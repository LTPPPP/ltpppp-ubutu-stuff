/**
 * Temperature Monitor - Reads temperature from various sources
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import { TemperatureReading } from '../shared/types.js';

const execAsync = promisify(exec);

export class TemperatureMonitor {
  private intervalId?: NodeJS.Timeout;

  /**
   * Read CPU temperature from thermal zones
   */
  private async readCPUTemp(): Promise<number> {
    try {
      // Try /sys/class/thermal first
      const thermalZones = await fs.readdir('/sys/class/thermal');
      const zoneDirs = thermalZones.filter((name) => name.startsWith('thermal_zone'));
      
      const temps: number[] = [];
      
      for (const zone of zoneDirs) {
        try {
          const typePath = `/sys/class/thermal/${zone}/type`;
          const tempPath = `/sys/class/thermal/${zone}/temp`;
          
          const type = await fs.readFile(typePath, 'utf-8');
          const tempStr = await fs.readFile(tempPath, 'utf-8');
          
          // Only use CPU-related thermal zones
          if (type.includes('cpu') || type.includes('CPU') || type.includes('x86_pkg_temp')) {
            const temp = parseInt(tempStr.trim(), 10) / 1000; // Convert from millidegrees
            temps.push(temp);
          }
        } catch (err) {
          // Skip this zone if we can't read it
        }
      }
      
      if (temps.length > 0) {
        return Math.max(...temps); // Return highest CPU temp
      }
      
      // Fallback to lm-sensors
      try {
        const { stdout } = await execAsync('sensors -j');
        const sensors = JSON.parse(stdout);
        
        // Parse common sensor output formats
        for (const chip of Object.values(sensors) as any[]) {
          for (const [, value] of Object.entries(chip)) {
            if (value && typeof value === 'object' && 'temp1_input' in value) {
              const temp = (value as any).temp1_input;
              if (typeof temp === 'number' && temp > 0) {
                temps.push(temp);
              }
            }
          }
        }
        
        if (temps.length > 0) {
          return Math.max(...temps);
        }
      } catch (err) {
        // Sensors not available
      }
      
      throw new Error('No CPU temperature sensors found');
    } catch (error) {
      console.error('Failed to read CPU temperature:', error);
      return 0;
    }
  }

  /**
   * Read GPU temperature (NVIDIA only for now)
   */
  private async readGPUTemp(): Promise<number | undefined> {
    try {
      const { stdout } = await execAsync('nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader,nounits');
      const temp = parseInt(stdout.trim(), 10);
      if (!isNaN(temp) && temp > 0) {
        return temp;
      }
    } catch (error) {
      // NVIDIA not available or not installed
    }
    return undefined;
  }

  /**
   * Read SSD temperature from NVMe
   */
  private async readSSDTemp(): Promise<number | undefined> {
    try {
      const { stdout } = await execAsync('nvme smart-log /dev/nvme0 -o json 2>/dev/null || echo "{}"');
      const smartLog = JSON.parse(stdout);
      
      if (smartLog.temperature) {
        // Some NVMe report in Kelvin, others in Celsius
        const temp = smartLog.temperature > 100 
          ? smartLog.temperature - 273.15 
          : smartLog.temperature;
        return temp;
      }
    } catch (error) {
      // NVMe not available
    }
    return undefined;
  }

  /**
   * Read all temperatures
   */
  async readAll(): Promise<TemperatureReading> {
    const [cpu, gpu, ssd] = await Promise.all([
      this.readCPUTemp(),
      this.readGPUTemp(),
      this.readSSDTemp(),
    ]);

    return {
      timestamp: Date.now(),
      cpu,
      gpu,
      ssd,
    };
  }

  /**
   * Start monitoring with callback
   */
  startMonitoring(intervalMs: number, callback: (reading: TemperatureReading) => void) {
    // Read immediately
    this.readAll().then((reading) => {
      callback(reading);
    });
    
    // Then periodically
    this.intervalId = setInterval(async () => {
      try {
        const reading = await this.readAll();
        callback(reading);
      } catch (error) {
        console.error('Temperature monitoring error:', error);
      }
    }, intervalMs);
  }

  /**
   * Stop monitoring
   */
  stopMonitoring() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
  }
}
