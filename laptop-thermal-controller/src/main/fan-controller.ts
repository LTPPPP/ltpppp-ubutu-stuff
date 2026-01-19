/**
 * Fan Controller - Controls laptop fan speed
 * Supports ThinkPad via /proc/acpi/ibm/fan and fancontrol
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import { FanCurve, FanStatus, SAFETY_THRESHOLDS } from '../shared/types.js';

const execAsync = promisify(exec);

export class FanController {
  private currentCurve?: FanCurve;
  private currentMode: 'auto' | 'manual' = 'auto';
  private targetSpeed: number = 0;
  private lastSetTime: number = 0;
  private fanControlMethod: 'thinkpad' | 'fancontrol' | 'none' = 'none';

  constructor() {
    this.detectFanControlMethod();
  }

  /**
   * Detect available fan control method
   */
  private async detectFanControlMethod(): Promise<void> {
    try {
      // Check for ThinkPad
      await fs.access('/proc/acpi/ibm/fan');
      this.fanControlMethod = 'thinkpad';
      console.log('Detected ThinkPad fan control');
      return;
    } catch {
      // Not ThinkPad
    }

    try {
      // Check for fancontrol
      await execAsync('which fancontrol');
      await fs.access('/etc/fancontrol');
      this.fanControlMethod = 'fancontrol';
      console.log('Detected fancontrol');
      return;
    } catch {
      // Not available
    }

    console.warn('No supported fan control method detected');
  }

  /**
   * Get current fan status
   */
  async getStatus(): Promise<FanStatus> {
    let currentSpeed = 0;
    let level: string | undefined;
    let isActive = true;

    try {
      if (this.fanControlMethod === 'thinkpad') {
        const status = await this.getThinkPadStatus();
        currentSpeed = status.speed;
        level = status.level;
        isActive = status.isActive;
      } else if (this.fanControlMethod === 'fancontrol') {
        // fancontrol doesn't provide easy status reading
        // Use target speed as current
        currentSpeed = this.targetSpeed;
      }
    } catch (error) {
      console.error('Failed to read fan status:', error);
      isActive = false;
    }

    return {
      mode: this.currentMode,
      currentSpeed,
      targetSpeed: this.targetSpeed,
      level,
      isActive,
    };
  }

  /**
   * Get ThinkPad fan status
   */
  private async getThinkPadStatus(): Promise<{ speed: number; level: string; isActive: boolean }> {
    try {
      const data = await fs.readFile('/proc/acpi/ibm/fan', 'utf-8');
      const lines = data.split('\n');
      
      let level = 'auto';
      
      for (const line of lines) {
        if (line.startsWith('status:')) {
          const match = line.match(/status:\s*(\w+)/);
          if (match) {
            level = match[1];
          }
        }
      }
      
      // Convert ThinkPad level to percentage
      // Levels: 0-7 or "auto", "disengaged"
      let speedPercent = 0;
      if (level === 'auto' || level === 'disengaged') {
        speedPercent = level === 'disengaged' ? 100 : 50; // Estimate
      } else {
        const levelNum = parseInt(level, 10);
        if (!isNaN(levelNum)) {
          speedPercent = Math.round((levelNum / 7) * 100);
        }
      }
      
      return {
        speed: speedPercent,
        level,
        isActive: true,
      };
    } catch (error) {
      return { speed: 0, level: 'unknown', isActive: false };
    }
  }

  /**
   * Calculate fan speed from temperature using curve
   */
  private calculateSpeedFromCurve(temp: number, curve: FanCurve): number {
    if (curve.points.length === 0) {
      return 20; // Default minimum
    }

    // Sort points by temperature
    const sortedPoints = [...curve.points].sort((a, b) => a.temp - b.temp);

    // If below minimum, use first point's speed
    if (temp <= sortedPoints[0].temp) {
      return sortedPoints[0].speed;
    }

    // If above maximum, use last point's speed
    if (temp >= sortedPoints[sortedPoints.length - 1].temp) {
      return sortedPoints[sortedPoints.length - 1].speed;
    }

    // Interpolate between two points
    for (let i = 0; i < sortedPoints.length - 1; i++) {
      const point1 = sortedPoints[i];
      const point2 = sortedPoints[i + 1];

      if (temp >= point1.temp && temp <= point2.temp) {
        // Linear interpolation
        const ratio = (temp - point1.temp) / (point2.temp - point1.temp);
        const speed = point1.speed + (point2.speed - point1.speed) * ratio;
        return Math.round(speed);
      }
    }

    return 20;
  }

  /**
   * Set fan speed for ThinkPad
   */
  private async setThinkPadSpeed(speed: number): Promise<void> {
    // Rate limiting
    const now = Date.now();
    if (now - this.lastSetTime < 1000) {
      return; // Don't change too frequently
    }

    // Convert percentage to ThinkPad level
    let level: string;
    if (speed <= 10) {
      level = '0';
    } else if (speed >= 95) {
      level = '7';
    } else {
      // Map percentage to 1-6
      const levelNum = Math.round(1 + (speed / 100) * 6);
      level = Math.min(levelNum, 6).toString();
    }

    try {
      // Write to fan control file
      // NOTE: This requires root privileges via polkit
      await fs.writeFile('/proc/acpi/ibm/fan', `level ${level}\n`, 'utf-8');
      this.lastSetTime = now;
      console.log(`Set ThinkPad fan to level ${level} (${speed}%)`);
    } catch (error) {
      console.error('Failed to set ThinkPad fan speed:', error);
      throw new Error(`Failed to set fan speed: ${error}`);
    }
  }

  /**
   * Set fan curve for auto mode
   */
  setCurve(curve: FanCurve): void {
    // Validate curve
    if (curve.points.length < 2) {
      throw new Error('Fan curve must have at least 2 points');
    }

    // Validate points
    for (const point of curve.points) {
      if (point.temp < 0 || point.temp > 120) {
        throw new Error(`Temperature out of range: ${point.temp}°C`);
      }
      if (point.speed < 0 || point.speed > 100) {
        throw new Error(`Speed out of range: ${point.speed}%`);
      }
    }

    // Sort points by temperature
    const sortedPoints = [...curve.points].sort((a, b) => a.temp - b.temp);

    this.currentCurve = {
      ...curve,
      points: sortedPoints,
    };
  }

  /**
   * Update fan speed based on temperature (auto mode)
   */
  async updateAuto(temp: number): Promise<void> {
    if (this.currentMode !== 'auto' || !this.currentCurve) {
      return;
    }

    const targetSpeed = this.calculateSpeedFromCurve(temp, this.currentCurve);
    
    // Safety check
    if (temp >= SAFETY_THRESHOLDS.CRITICAL_TEMP) {
      // Force maximum speed in critical temperature
      this.targetSpeed = 100;
    } else {
      this.targetSpeed = targetSpeed;
    }

    // Apply speed with rate limiting
    if (this.fanControlMethod === 'thinkpad') {
      await this.setThinkPadSpeed(this.targetSpeed);
    }
    // fancontrol would need different implementation
  }

  /**
   * Set manual fan speed
   */
  async setManualSpeed(speed: number): Promise<void> {
    if (this.currentMode !== 'manual') {
      throw new Error('Not in manual mode');
    }

    // Validate
    if (speed < SAFETY_THRESHOLDS.MIN_FAN_SPEED || speed > SAFETY_THRESHOLDS.MAX_FAN_SPEED) {
      throw new Error(`Speed must be between ${SAFETY_THRESHOLDS.MIN_FAN_SPEED}% and ${SAFETY_THRESHOLDS.MAX_FAN_SPEED}%`);
    }

    this.targetSpeed = Math.round(speed);

    if (this.fanControlMethod === 'thinkpad') {
      await this.setThinkPadSpeed(this.targetSpeed);
    }
  }

  /**
   * Set mode (auto/manual)
   */
  setMode(mode: 'auto' | 'manual'): void {
    this.currentMode = mode;

    if (mode === 'auto' && this.fanControlMethod === 'thinkpad') {
      // Return to auto mode for ThinkPad
      this.setThinkPadSpeed(50).catch(console.error); // Will trigger auto
    }
  }

  getCurve(): FanCurve | undefined {
    return this.currentCurve;
  }

  getMode(): 'auto' | 'manual' {
    return this.currentMode;
  }
}
