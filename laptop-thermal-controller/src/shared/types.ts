/**
 * Shared types for Laptop Thermal Controller
 */

export interface TemperatureReading {
  timestamp: number;
  cpu: number; // °C
  gpu?: number; // °C
  ssd?: number; // °C
}

export interface FanCurvePoint {
  temp: number; // °C
  speed: number; // 0-100%
}

export interface FanCurve {
  points: FanCurvePoint[];
  mode: 'auto' | 'manual';
}

export interface Preset {
  id: string;
  name: string;
  curve: FanCurve;
  description?: string;
  createdAt: number;
}

export interface FanStatus {
  mode: 'auto' | 'manual';
  currentSpeed: number; // 0-100%
  targetSpeed: number; // 0-100%
  level?: string; // ThinkPad: "0-7", "auto", "disengaged"
  isActive: boolean;
}

export interface SystemStatus {
  temperature: TemperatureReading;
  fan: FanStatus;
  activePreset?: string;
  safetyMode: boolean; // Fail-safe active
  ram?: {
    total: number; // Bytes
    used: number; // Bytes
    free: number; // Bytes
  };
}

// Default presets
export const DEFAULT_PRESETS: Preset[] = [
  {
    id: 'silent',
    name: 'Silent',
    description: 'Prioritize quiet operation, slower fan ramp',
    createdAt: Date.now(),
    curve: {
      mode: 'auto',
      points: [
        { temp: 40, speed: 20 },
        { temp: 50, speed: 25 },
        { temp: 60, speed: 35 },
        { temp: 70, speed: 50 },
        { temp: 80, speed: 70 },
        { temp: 90, speed: 100 },
      ],
    },
  },
  {
    id: 'balanced',
    name: 'Balanced',
    description: 'Balance between performance and noise',
    createdAt: Date.now(),
    curve: {
      mode: 'auto',
      points: [
        { temp: 40, speed: 30 },
        { temp: 50, speed: 40 },
        { temp: 60, speed: 55 },
        { temp: 70, speed: 70 },
        { temp: 80, speed: 85 },
        { temp: 85, speed: 100 },
      ],
    },
  },
  {
    id: 'performance',
    name: 'Performance',
    description: 'Early fan ramp-up, keep temperatures low',
    createdAt: Date.now(),
    curve: {
      mode: 'auto',
      points: [
        { temp: 35, speed: 40 },
        { temp: 45, speed: 50 },
        { temp: 55, speed: 65 },
        { temp: 65, speed: 80 },
        { temp: 75, speed: 95 },
        { temp: 80, speed: 100 },
      ],
    },
  },
];

// Safety thresholds
export const SAFETY_THRESHOLDS = {
  CRITICAL_TEMP: 95, // °C - Immediate fail-safe
  WARNING_TEMP: 85, // °C - Warning
  MAX_FAN_CHANGE_RATE: 10, // % per second
  MIN_FAN_SPEED: 20, // Minimum % when manual
  MAX_FAN_SPEED: 100, // Maximum %
} as const;

// IPC Channel names
export const IPC_CHANNELS = {
  // Temperature
  TEMP_READ: 'temperature:read',
  TEMP_START_MONITOR: 'temperature:start-monitor',
  TEMP_STOP_MONITOR: 'temperature:stop-monitor',
  
  // Fan
  FAN_GET_STATUS: 'fan:get-status',
  FAN_SET_MODE: 'fan:set-mode',
  FAN_SET_SPEED: 'fan:set-speed',
  FAN_SET_CURVE: 'fan:set-curve',
  
  // Presets
  PRESET_GET_ALL: 'preset:get-all',
  PRESET_APPLY: 'preset:apply',
  PRESET_SAVE: 'preset:save',
  PRESET_DELETE: 'preset:delete',
  
  // Logs
  LOG_GET_HISTORY: 'log:get-history',
  LOG_EXPORT_CSV: 'log:export-csv',
  
  // System
  SYSTEM_GET_STATUS: 'system:get-status',
  
  // Events (from main to renderer)
  TEMP_UPDATE: 'temperature:update',
  FAN_UPDATE: 'fan:update',
  SAFETY_ALERT: 'safety:alert',
} as const;
