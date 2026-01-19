/**
 * Preload script - Exposes IPC API to renderer
 */

import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS, TemperatureReading, FanStatus, FanCurve, Preset, SystemStatus } from '../shared/types.js';

// IPC API for renderer
const electronAPI = {
  // Temperature
  temperature: {
    read: (): Promise<TemperatureReading> => 
      ipcRenderer.invoke(IPC_CHANNELS.TEMP_READ),
    onUpdate: (callback: (reading: TemperatureReading) => void) => {
      ipcRenderer.on(IPC_CHANNELS.TEMP_UPDATE, (_, reading) => callback(reading));
      return () => ipcRenderer.removeAllListeners(IPC_CHANNELS.TEMP_UPDATE);
    },
  },

  // Fan
  fan: {
    getStatus: (): Promise<FanStatus> => 
      ipcRenderer.invoke(IPC_CHANNELS.FAN_GET_STATUS),
    setMode: (mode: 'auto' | 'manual'): Promise<void> => 
      ipcRenderer.invoke(IPC_CHANNELS.FAN_SET_MODE, mode),
    setSpeed: (speed: number): Promise<void> => 
      ipcRenderer.invoke(IPC_CHANNELS.FAN_SET_SPEED, speed),
    setCurve: (curve: FanCurve): Promise<void> => 
      ipcRenderer.invoke(IPC_CHANNELS.FAN_SET_CURVE, curve),
    onUpdate: (callback: (status: FanStatus) => void) => {
      ipcRenderer.on(IPC_CHANNELS.FAN_UPDATE, (_, status) => callback(status));
      return () => ipcRenderer.removeAllListeners(IPC_CHANNELS.FAN_UPDATE);
    },
  },

  // Presets
  presets: {
    getAll: (): Promise<Preset[]> => 
      ipcRenderer.invoke(IPC_CHANNELS.PRESET_GET_ALL),
    apply: (id: string): Promise<void> => 
      ipcRenderer.invoke(IPC_CHANNELS.PRESET_APPLY, id),
    save: (preset: Preset): Promise<void> => 
      ipcRenderer.invoke(IPC_CHANNELS.PRESET_SAVE, preset),
    delete: (id: string): Promise<void> => 
      ipcRenderer.invoke(IPC_CHANNELS.PRESET_DELETE, id),
  },

  // Logs
  logs: {
    getHistory: (startTime?: number, endTime?: number, limit?: number): Promise<TemperatureReading[]> => 
      ipcRenderer.invoke(IPC_CHANNELS.LOG_GET_HISTORY, startTime, endTime, limit),
    exportCSV: (startTime?: number, endTime?: number): Promise<string> => 
      ipcRenderer.invoke(IPC_CHANNELS.LOG_EXPORT_CSV, startTime, endTime),
  },

  // System
  system: {
    getStatus: (): Promise<SystemStatus> => 
      ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_GET_STATUS),
  },

  // Safety alerts
  onSafetyAlert: (callback: (alert: { type: 'warning' | 'critical'; message: string }) => void) => {
    ipcRenderer.on(IPC_CHANNELS.SAFETY_ALERT, (_, alert) => callback(alert));
    return () => ipcRenderer.removeAllListeners(IPC_CHANNELS.SAFETY_ALERT);
  },
};

// Expose API to renderer
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// Type definitions for renderer
declare global {
  interface Window {
    electronAPI: typeof electronAPI;
  }
}
