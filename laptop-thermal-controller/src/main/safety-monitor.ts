/**
 * Safety Monitor - Monitors temperatures and triggers fail-safe
 */

import { Notification } from 'electron';
import { TemperatureReading, SAFETY_THRESHOLDS } from '../shared/types.js';
import { FanController } from './fan-controller.js';

export type SafetyAlertCallback = (alert: { type: 'warning' | 'critical'; message: string }) => void;

export class SafetyMonitor {
  private fanController: FanController;
  private isFailSafeActive: boolean = false;
  private alertCallback?: SafetyAlertCallback;
  private lastAlertTime: number = 0;
  private readonly ALERT_COOLDOWN = 60000; // 1 minute between alerts

  constructor(fanController: FanController) {
    this.fanController = fanController;
  }

  setAlertCallback(callback: SafetyAlertCallback) {
    this.alertCallback = callback;
  }

  /**
   * Check temperature and trigger fail-safe if needed
   */
  async checkTemperature(reading: TemperatureReading): Promise<boolean> {
    const maxTemp = Math.max(
      reading.cpu,
      reading.gpu || 0,
      reading.ssd || 0
    );

    // Critical temperature - immediate fail-safe
    if (maxTemp >= SAFETY_THRESHOLDS.CRITICAL_TEMP) {
      await this.triggerFailSafe(
        `Critical temperature detected: ${maxTemp.toFixed(1)}°C. Enabling fail-safe mode.`
      );
      return true;
    }

    // Warning temperature
    if (maxTemp >= SAFETY_THRESHOLDS.WARNING_TEMP && !this.isFailSafeActive) {
      this.triggerWarning(
        `High temperature warning: ${maxTemp.toFixed(1)}°C`
      );
    }

    // Auto-disable fail-safe if temperature is safe again
    if (this.isFailSafeActive && maxTemp < SAFETY_THRESHOLDS.WARNING_TEMP) {
      await this.disableFailSafe();
    }

    return this.isFailSafeActive;
  }

  /**
   * Trigger fail-safe mode
   */
  private async triggerFailSafe(message: string): Promise<void> {
    if (this.isFailSafeActive) {
      return; // Already in fail-safe
    }

    this.isFailSafeActive = true;

    // Switch to manual mode temporarily to force maximum fan speed
    this.fanController.setMode('manual');

    // Force maximum fan speed
    try {
      await this.fanController.setManualSpeed(100);
    } catch (error) {
      // If that fails, try to switch back and let auto mode handle it
      console.error('Failed to set fail-safe fan speed:', error);
      this.fanController.setMode('auto');
    }

    this.sendAlert('critical', message);
  }

  /**
   * Disable fail-safe mode
   */
  private async disableFailSafe(): Promise<void> {
    this.isFailSafeActive = false;
    // Fan controller will resume normal operation in auto mode
  }

  /**
   * Trigger warning
   */
  private triggerWarning(message: string): void {
    this.sendAlert('warning', message);
  }

  /**
   * Send alert notification
   */
  private sendAlert(type: 'warning' | 'critical', message: string): void {
    const now = Date.now();
    if (now - this.lastAlertTime < this.ALERT_COOLDOWN) {
      return; // Rate limit alerts
    }
    this.lastAlertTime = now;

    // Send to callback if available
    if (this.alertCallback) {
      this.alertCallback({ type, message });
    }

    // Show system notification
    if (Notification.isSupported()) {
      const notification = new Notification({
        title: type === 'critical' ? '🔥 Critical Temperature' : '⚠️ High Temperature',
        body: message,
        urgency: type === 'critical' ? 'critical' : 'normal',
      });
      notification.show();
    }
  }

  /**
   * Get fail-safe status
   */
  isFailSafeActiveState(): boolean {
    return this.isFailSafeActive;
  }
}
