/**
 * System Tray Module
 * Creates system tray icon with context menu for app control
 * 
 * Features:
 * - Show/Hide main window
 * - Toggle auto-start
 * - Quick access to clear history
 * - Quit application
 */

import { Tray, Menu, MenuItemConstructorOptions, nativeImage, app, BrowserWindow } from 'electron';
import * as path from 'path';
import * as fs from 'fs';

export class TrayManager {
  private tray: Tray | null = null;
  private mainWindow: BrowserWindow | null = null;
  private autoStartEnabled: boolean = false;

  constructor(mainWindow: BrowserWindow) {
    this.mainWindow = mainWindow;
    this.createTray();
  }

  /**
   * Create system tray icon
   */
  private createTray(): void {
    // Create tray icon - use a simple icon or generate one
    const iconPath = this.getIconPath();
    const icon = this.loadOrCreateIcon(iconPath);
    
    this.tray = new Tray(icon);
    this.tray.setToolTip('LTPaste');
    
    this.updateContextMenu();

    // Click on tray to show/hide window
    this.tray.on('click', () => {
      this.toggleWindow();
    });

    // Double-click to show window
    this.tray.on('double-click', () => {
      this.showWindow();
    });
  }

  /**
   * Get icon path
   */
  private getIconPath(): string {
    // Try to find icon in assets folder
    const possiblePaths = [
      path.join(__dirname, '../../assets/icons/tray-icon.png'),
      path.join(__dirname, '../assets/icons/tray-icon.png'),
      path.join(app.getAppPath(), 'assets/icons/tray-icon.png'),
    ];

    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        return p;
      }
    }

    // Return empty path if not found (will create programmatic icon)
    return '';
  }

  /**
   * Load icon from file or create a simple one
   */
  private loadOrCreateIcon(iconPath: string): Electron.NativeImage {
    if (iconPath && fs.existsSync(iconPath)) {
      return nativeImage.createFromPath(iconPath);
    }

    // Create a simple 22x22 programmatic icon (clipboard-like)
    // This is a basic icon, can be replaced with proper asset
    const size = 22;
    const canvas = Buffer.alloc(size * size * 4);
    
    // Create a simple clipboard icon pattern (light colored on transparent)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        
        // Draw clipboard outline
        const isOutline = (
          (x >= 4 && x <= 17 && y >= 2 && y <= 19) && // Main rectangle
          (x === 4 || x === 17 || y === 2 || y === 19 || // Border
           (x >= 7 && x <= 14 && y === 0) || // Clip top
           (x === 7 && y <= 4) || (x === 14 && y <= 4)) // Clip sides
        );
        
        const isFill = (
          (x >= 5 && x <= 16 && y >= 3 && y <= 18) && // Inner area
          !(x >= 7 && x <= 14 && y >= 0 && y <= 3) // Clip cutout
        );

        if (isOutline) {
          canvas[idx] = 200;     // R
          canvas[idx + 1] = 200; // G
          canvas[idx + 2] = 220; // B
          canvas[idx + 3] = 255; // A
        } else if (isFill) {
          canvas[idx] = 60;      // R
          canvas[idx + 1] = 60;  // G
          canvas[idx + 2] = 80;  // B
          canvas[idx + 3] = 200; // A
        } else {
          canvas[idx] = 0;       // R
          canvas[idx + 1] = 0;   // G
          canvas[idx + 2] = 0;   // B
          canvas[idx + 3] = 0;   // A (transparent)
        }
      }
    }

    return nativeImage.createFromBuffer(canvas, { 
      width: size, 
      height: size, 
      scaleFactor: 1.0 
    });
  }

  /**
   * Update context menu
   */
  private updateContextMenu(): void {
    if (!this.tray) return;

    const menuItems: MenuItemConstructorOptions[] = [
      {
        label: 'Show LTPaste',
        click: () => this.showWindow(),
      },
      {
        label: 'Hide',
        click: () => this.hideWindow(),
      },
      { type: 'separator' },
      {
        label: 'Auto-start with System',
        type: 'checkbox',
        checked: this.autoStartEnabled,
        click: (menuItem) => {
          this.toggleAutoStart(menuItem.checked);
        },
      },
      { type: 'separator' },
      {
        label: 'Clear Text History',
        click: () => {
          if (this.mainWindow) {
            this.mainWindow.webContents.send('clipboard:clear-text-request');
          }
        },
      },
      {
        label: 'Clear Image History',
        click: () => {
          if (this.mainWindow) {
            this.mainWindow.webContents.send('clipboard:clear-image-request');
          }
        },
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          app.quit();
        },
      },
    ];

    const contextMenu = Menu.buildFromTemplate(menuItems);
    this.tray.setContextMenu(contextMenu);
  }

  /**
   * Toggle main window visibility
   */
  private toggleWindow(): void {
    if (!this.mainWindow) return;

    if (this.mainWindow.isVisible()) {
      this.hideWindow();
    } else {
      this.showWindow();
    }
  }

  /**
   * Show main window
   */
  showWindow(): void {
    if (!this.mainWindow) return;

    this.mainWindow.show();
    this.mainWindow.focus();
  }

  /**
   * Hide main window
   */
  hideWindow(): void {
    if (!this.mainWindow) return;

    this.mainWindow.hide();
  }

  /**
   * Toggle auto-start with system
   */
  private toggleAutoStart(enabled: boolean): void {
    this.autoStartEnabled = enabled;
    
    app.setLoginItemSettings({
      openAtLogin: enabled,
      path: process.execPath,
      args: ['--hidden'],
    });

    this.updateContextMenu();
  }

  /**
   * Set auto-start state (for initialization)
   */
  setAutoStartState(enabled: boolean): void {
    this.autoStartEnabled = enabled;
    this.updateContextMenu();
  }

  /**
   * Get current auto-start state
   */
  getAutoStartState(): boolean {
    return this.autoStartEnabled;
  }

  /**
   * Destroy tray
   */
  destroy(): void {
    if (this.tray) {
      this.tray.destroy();
      this.tray = null;
    }
  }
}

// Export singleton factory
let trayInstance: TrayManager | null = null;

export function createTrayManager(mainWindow: BrowserWindow): TrayManager {
  if (trayInstance) {
    trayInstance.destroy();
  }
  trayInstance = new TrayManager(mainWindow);
  return trayInstance;
}

export function getTrayManager(): TrayManager | null {
  return trayInstance;
}
