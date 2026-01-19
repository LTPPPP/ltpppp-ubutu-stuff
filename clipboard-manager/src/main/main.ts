/**
 * Main Entry Point for Clipboard Manager
 * 
 * Architecture:
 * - Creates BrowserWindow for renderer process
 * - Sets up system tray for background running
 * - Registers IPC handlers for renderer communication
 * - Starts clipboard watcher for monitoring
 * - Registers global shortcuts
 */

import {
  app,
  BrowserWindow,
  ipcMain,
  globalShortcut,
  dialog,
  shell,
} from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { getStorage, closeStorage } from './storage';
import { getClipboardWatcher, stopClipboardWatcher } from './clipboardWatcher';
import { createTrayManager, getTrayManager } from './tray';
import { IPC_CHANNELS, TextItem, ImageItem, DEFAULT_SETTINGS } from '../shared/types';

// Keep reference to prevent garbage collection
let mainWindow: BrowserWindow | null = null;
let isQuitting = false;

// Development mode check
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

/**
 * Create the main application window
 */
function createWindow(): BrowserWindow {
  mainWindow = new BrowserWindow({
    width: 450,
    height: 650,
    minWidth: 350,
    minHeight: 400,
    show: false, // Show after ready
    frame: true,
    transparent: false,
    resizable: true,
    skipTaskbar: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      sandbox: false,
    },
    // Dark theme window
    backgroundColor: '#1a1a2e',
    titleBarStyle: 'default',
    title: 'LTPaste',
  });

  // Load renderer
  if (isDev) {
    // Development: Load from Vite dev server
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    // Production: Load from built files
    // __dirname is dist/main/main, so go up 3 levels to dist/renderer
    mainWindow.loadFile(path.join(__dirname, '../../renderer/index.html'));
  }

  // Handle window ready
  mainWindow.once('ready-to-show', () => {
    // Check if started with --hidden flag
    const startHidden = process.argv.includes('--hidden');
    if (!startHidden) {
      mainWindow?.show();
    }
  });

  // Hide instead of close (for system tray)
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  return mainWindow;
}

/**
 * Register IPC handlers for renderer communication
 */
function registerIpcHandlers(): void {
  const storage = getStorage();
  const watcher = getClipboardWatcher();

  // =============== DATA REQUESTS ===============

  // Get text history
  ipcMain.handle(IPC_CHANNELS.GET_TEXT_HISTORY, async (_event, limit?: number, offset?: number) => {
    return storage.getTextHistory(limit, offset);
  });

  // Get image history
  ipcMain.handle(IPC_CHANNELS.GET_IMAGE_HISTORY, async (_event, limit?: number, offset?: number) => {
    return storage.getImageHistory(limit, offset);
  });

  // Search history
  ipcMain.handle(IPC_CHANNELS.SEARCH_HISTORY, async (_event, query: string, type?: 'text' | 'image') => {
    if (type === 'image') {
      // For images, search is not text-based, just return all
      return storage.getImageHistory();
    }
    return { items: storage.searchText(query), total: 0, hasMore: false };
  });

  // =============== ACTIONS ===============

  // Copy text item back to clipboard
  ipcMain.handle(IPC_CHANNELS.COPY_TEXT_ITEM, async (_event, id: number) => {
    const item = storage.getTextById(id);
    if (item) {
      watcher.copyText(item.content);
      return true;
    }
    return false;
  });

  // Copy image item back to clipboard
  ipcMain.handle(IPC_CHANNELS.COPY_IMAGE_ITEM, async (_event, id: number) => {
    const item = storage.getImageById(id);
    if (item && fs.existsSync(item.path)) {
      watcher.copyImage(item.path);
      return true;
    }
    return false;
  });

  // Delete item
  ipcMain.handle(IPC_CHANNELS.DELETE_ITEM, async (_event, id: number, type: 'text' | 'image') => {
    return storage.deleteItem(id, type);
  });

  // Pin/Unpin item
  ipcMain.handle(IPC_CHANNELS.PIN_ITEM, async (_event, id: number, type: 'text' | 'image') => {
    return storage.togglePin(id, type);
  });

  // Clear text history
  ipcMain.handle(IPC_CHANNELS.CLEAR_TEXT_HISTORY, async () => {
    return storage.clearHistory('text');
  });

  // Clear image history
  ipcMain.handle(IPC_CHANNELS.CLEAR_IMAGE_HISTORY, async () => {
    return storage.clearHistory('image');
  });

  // =============== APP ACTIONS ===============

  // Export history
  ipcMain.handle(IPC_CHANNELS.EXPORT_HISTORY, async () => {
    const result = await dialog.showSaveDialog({
      title: 'Export Clipboard History',
      defaultPath: `clipboard-history-${Date.now()}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }],
    });

    if (!result.canceled && result.filePath) {
      const history = storage.exportHistory();
      fs.writeFileSync(result.filePath, JSON.stringify(history, null, 2));
      shell.showItemInFolder(result.filePath);
      return true;
    }
    return false;
  });

  // Get settings
  ipcMain.handle(IPC_CHANNELS.GET_SETTINGS, async () => {
    const tray = getTrayManager();
    return {
      ...DEFAULT_SETTINGS,
      autoStart: tray?.getAutoStartState() ?? false,
    };
  });

  // Toggle autostart
  ipcMain.handle(IPC_CHANNELS.TOGGLE_AUTOSTART, async (_event, enabled: boolean) => {
    app.setLoginItemSettings({
      openAtLogin: enabled,
      path: process.execPath,
      args: ['--hidden'],
    });
    const tray = getTrayManager();
    tray?.setAutoStartState(enabled);
    return enabled;
  });

  // =============== WINDOW CONTROL ===============

  ipcMain.on(IPC_CHANNELS.HIDE_WINDOW, () => {
    mainWindow?.hide();
  });

  ipcMain.on(IPC_CHANNELS.SHOW_WINDOW, () => {
    mainWindow?.show();
    mainWindow?.focus();
  });
}

/**
 * Setup clipboard watcher events to notify renderer
 */
function setupClipboardEvents(): void {
  const watcher = getClipboardWatcher();

  watcher.on('text-added', (item: TextItem) => {
    mainWindow?.webContents.send(IPC_CHANNELS.CLIPBOARD_TEXT_ADDED, item);
  });

  watcher.on('image-added', (item: ImageItem) => {
    mainWindow?.webContents.send(IPC_CHANNELS.CLIPBOARD_IMAGE_ADDED, item);
  });

  // Start watching
  watcher.start();
}

/**
 * Register global shortcuts
 */
function registerGlobalShortcuts(): void {
  // Default: Ctrl+Shift+V to show window
  const shortcut = DEFAULT_SETTINGS.globalShortcut;
  
  const registered = globalShortcut.register(shortcut, () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });

  if (!registered) {
    console.error(`Failed to register global shortcut: ${shortcut}`);
  } else {
    console.log(`Global shortcut registered: ${shortcut}`);
  }
}

/**
 * App initialization
 */
async function initializeApp(): Promise<void> {
  // Create window
  const window = createWindow();

  // Setup tray
  createTrayManager(window);

  // Register IPC handlers
  registerIpcHandlers();

  // Setup clipboard events
  setupClipboardEvents();

  // Register shortcuts
  registerGlobalShortcuts();

  console.log('[App] Clipboard Manager initialized');
}

// =============== APP LIFECYCLE ===============

// Single instance lock
const gotSingleInstance = app.requestSingleInstanceLock();

if (!gotSingleInstance) {
  app.quit();
} else {
  app.on('second-instance', () => {
    // Focus existing window
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  // App ready
  app.whenReady().then(initializeApp);
}

// Quit handling
app.on('before-quit', () => {
  isQuitting = true;
});

app.on('will-quit', () => {
  // Cleanup
  globalShortcut.unregisterAll();
  stopClipboardWatcher();
  closeStorage();
});

// macOS specific (not really needed for Linux but good practice)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Don't quit on Linux - keep running in tray
    // app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
