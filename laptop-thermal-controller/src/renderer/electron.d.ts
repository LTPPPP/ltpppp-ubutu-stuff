/**
 * Type definitions for Electron API exposed via preload script
 */

import { IPC_CHANNELS, TemperatureReading, FanStatus, FanCurve, Preset, SystemStatus } from '../shared/types';

export interface ElectronAPI {
  temperature: {
    read: () => Promise<TemperatureReading>;
    onUpdate: (callback: (reading: TemperatureReading) => void) => () => void;
  };
  fan: {
    getStatus: () => Promise<FanStatus>;
    setMode: (mode: 'auto' | 'manual') => Promise<void>;
    setSpeed: (speed: number) => Promise<void>;
    setCurve: (curve: FanCurve) => Promise<void>;
    onUpdate: (callback: (status: FanStatus) => void) => () => void;
  };
  presets: {
    getAll: () => Promise<Preset[]>;
    apply: (id: string) => Promise<void>;
    save: (preset: Preset) => Promise<void>;
    delete: (id: string) => Promise<void>;
  };
  logs: {
    getHistory: (startTime?: number, endTime?: number, limit?: number) => Promise<TemperatureReading[]>;
    exportCSV: (startTime?: number, endTime?: number) => Promise<string>;
  };
  system: {
    getStatus: () => Promise<SystemStatus>;
  };
  onSafetyAlert: (callback: (alert: { type: 'warning' | 'critical'; message: string }) => void) => () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
