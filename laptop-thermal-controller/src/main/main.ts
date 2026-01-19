/**
 * Main Electron Process - Entry point
 */

import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } from 'electron';
import * as path from 'path';
import { fileURLToPath } from 'url';
import * as os from 'os';
import { TemperatureMonitor } from './temperature-monitor.js';

// ES modules don't have __dirname, so we need to create it
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import { FanController } from './fan-controller.js';
import { SafetyMonitor } from './safety-monitor.js';
import { Logger } from './logger.js';
import { PresetManager } from './preset-manager.js';
import {
  IPC_CHANNELS,
  TemperatureReading,
  FanCurve,
  SystemStatus,
} from '../shared/types.js';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let temperatureMonitor: TemperatureMonitor;
let fanController: FanController;
let safetyMonitor: SafetyMonitor;
let logger: Logger;
let presetManager: PresetManager;
let activePresetId: string | undefined;
let currentTemperature: TemperatureReading | null = null;

// Create application window
function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, '../../assets/icon.png'),
    titleBarStyle: 'default',
  });

  // Load app
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  // Handle window close
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Initialize core components
function initializeComponents(): void {
  // Initialize logger
  logger = new Logger();

  // Initialize preset manager
  presetManager = new PresetManager(logger);

  // Initialize fan controller
  fanController = new FanController();
  
  // Set default preset (balanced)
  const defaultPreset = presetManager.get('balanced');
  if (defaultPreset) {
    fanController.setCurve(defaultPreset.curve);
    activePresetId = 'balanced';
  }

  // Initialize safety monitor
  safetyMonitor = new SafetyMonitor(fanController);
  safetyMonitor.setAlertCallback((alert) => {
    if (mainWindow) {
      mainWindow.webContents.send(IPC_CHANNELS.SAFETY_ALERT, alert);
    }
  });

  // Initialize temperature monitor
  temperatureMonitor = new TemperatureMonitor();
  
  // Start monitoring (1 second interval)
  temperatureMonitor.startMonitoring(1000, async (reading: TemperatureReading) => {
    currentTemperature = reading;

    // Update logger last reading
    logger.setLastReading(reading);

    // Update fan in auto mode
    if (fanController.getMode() === 'auto') {
      await fanController.updateAuto(reading.cpu);
    }

    // Safety check
    await safetyMonitor.checkTemperature(reading);

    // Send update to renderer
    if (mainWindow) {
      mainWindow.webContents.send(IPC_CHANNELS.TEMP_UPDATE, reading);
    }

    // Update tray icon
    updateTrayIcon(reading);
  });

  // Start auto-logging
  logger.startAutoLog();
}

// IPC Handlers

// Temperature handlers
ipcMain.handle(IPC_CHANNELS.TEMP_READ, async (): Promise<TemperatureReading> => {
  return await temperatureMonitor.readAll();
});

// Fan handlers
ipcMain.handle(IPC_CHANNELS.FAN_GET_STATUS, async () => {
  return await fanController.getStatus();
});

ipcMain.handle(IPC_CHANNELS.FAN_SET_MODE, async (_, mode: 'auto' | 'manual') => {
  fanController.setMode(mode);
  
  // If switching to auto, update immediately
  if (mode === 'auto' && currentTemperature) {
    await fanController.updateAuto(currentTemperature.cpu);
  }

  const status = await fanController.getStatus();
  if (mainWindow) {
    mainWindow.webContents.send(IPC_CHANNELS.FAN_UPDATE, status);
  }
});

ipcMain.handle(IPC_CHANNELS.FAN_SET_SPEED, async (_, speed: number) => {
  await fanController.setManualSpeed(speed);
  
  const status = await fanController.getStatus();
  if (mainWindow) {
    mainWindow.webContents.send(IPC_CHANNELS.FAN_UPDATE, status);
  }
});

ipcMain.handle(IPC_CHANNELS.FAN_SET_CURVE, async (_, curve: FanCurve) => {
  fanController.setCurve(curve);
  
  // Update immediately if in auto mode
  if (fanController.getMode() === 'auto' && currentTemperature) {
    await fanController.updateAuto(currentTemperature.cpu);
  }
});

// Preset handlers
ipcMain.handle(IPC_CHANNELS.PRESET_GET_ALL, async () => {
  return presetManager.getAll();
});

ipcMain.handle(IPC_CHANNELS.PRESET_APPLY, async (_, id: string) => {
  const preset = presetManager.get(id);
  if (!preset) {
    throw new Error('Preset not found');
  }

  fanController.setCurve(preset.curve);
  fanController.setMode(preset.curve.mode);
  activePresetId = id;

  // Update immediately
  if (currentTemperature) {
    await fanController.updateAuto(currentTemperature.cpu);
  }

  const status = await fanController.getStatus();
  if (mainWindow) {
    mainWindow.webContents.send(IPC_CHANNELS.FAN_UPDATE, status);
  }
});

ipcMain.handle(IPC_CHANNELS.PRESET_SAVE, async (_, preset) => {
  presetManager.save(preset);
});

ipcMain.handle(IPC_CHANNELS.PRESET_DELETE, async (_, id: string) => {
  presetManager.delete(id);
});

// Log handlers
ipcMain.handle(IPC_CHANNELS.LOG_GET_HISTORY, async (_, startTime?: number, endTime?: number, limit?: number) => {
  return logger.getHistory(startTime, endTime, limit);
});

ipcMain.handle(IPC_CHANNELS.LOG_EXPORT_CSV, async (_, startTime?: number, endTime?: number) => {
  return logger.exportToCSV(startTime, endTime);
});

// System status handler
ipcMain.handle(IPC_CHANNELS.SYSTEM_GET_STATUS, async (): Promise<SystemStatus> => {
  const temp = currentTemperature || await temperatureMonitor.readAll();
  const fanStatus = await fanController.getStatus();
  const safetyMode = safetyMonitor.isFailSafeActiveState();
  
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;

  return {
    temperature: temp,
    fan: fanStatus,
    activePreset: activePresetId,
    safetyMode,
    ram: {
      total: totalMem,
      used: usedMem,
      free: freeMem,
    },
  };
});

// Tray icon
function createTray(): void {
  const iconPath = path.join(__dirname, '../../assets/icon.png');
  const icon = nativeImage.createFromPath(iconPath);
  
  tray = new Tray(icon);
  tray.setToolTip('Laptop Thermal Controller');
  updateTrayMenu();
}

function updateTrayMenu(): void {
  if (!tray) return;

  const presets = presetManager.getAll();
  const presetMenuItems = presets.map(p => ({
    label: p.name,
    type: 'radio' as const,
    checked: p.id === activePresetId,
    click: () => {
      const preset = presetManager.get(p.id);
      if (preset) {
        fanController.setCurve(preset.curve);
        activePresetId = preset.id;
      }
    },
  }));

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Laptop Thermal Controller',
      enabled: false,
    },
    { type: 'separator' },
    {
      label: 'Show Window',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
        }
      },
    },
    {
      label: 'Presets',
      submenu: presetMenuItems,
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
}

function updateTrayIcon(reading: TemperatureReading): void {
  if (!tray) return;

  const temp = Math.max(reading.cpu, reading.gpu || 0);
  const tempStr = `${temp.toFixed(0)}°C`;
  tray.setToolTip(`CPU: ${tempStr}`);
}

// App lifecycle
app.whenReady().then(() => {
  initializeComponents();
  createWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // On Linux, keep app running when all windows are closed
  if (process.platform !== 'darwin') {
    // Don't quit, just hide
  }
});

app.on('before-quit', () => {
  // Cleanup
  if (temperatureMonitor) {
    temperatureMonitor.stopMonitoring();
  }
  if (logger) {
    logger.close();
  }
});

// Periodic fan status updates
setInterval(async () => {
  if (mainWindow) {
    const status = await fanController.getStatus();
    mainWindow.webContents.send(IPC_CHANNELS.FAN_UPDATE, status);
  }
}, 2000); // Every 2 seconds
