/**
 * Preload Script
 * Exposes safe IPC methods to renderer via contextBridge
 * 
 * This creates a secure bridge between main and renderer processes
 * following Electron security best practices (contextIsolation)
 */

import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS, TextItem, ImageItem, PaginatedResponse, AppSettings } from '../shared/types';

// Type-safe API exposed to renderer
export interface ClipboardAPI {
  // Data fetching
  getTextHistory: (limit?: number, offset?: number) => Promise<PaginatedResponse<TextItem>>;
  getImageHistory: (limit?: number, offset?: number) => Promise<PaginatedResponse<ImageItem>>;
  searchHistory: (query: string, type?: 'text' | 'image') => Promise<PaginatedResponse<TextItem | ImageItem>>;
  
  // Actions
  copyTextItem: (id: number) => Promise<boolean>;
  copyImageItem: (id: number) => Promise<boolean>;
  deleteItem: (id: number, type: 'text' | 'image') => Promise<boolean>;
  pinItem: (id: number, type: 'text' | 'image') => Promise<boolean>;
  clearTextHistory: () => Promise<number>;
  clearImageHistory: () => Promise<number>;
  
  // App actions
  exportHistory: () => Promise<boolean>;
  getSettings: () => Promise<AppSettings>;
  toggleAutostart: (enabled: boolean) => Promise<boolean>;
  
  // Window control
  hideWindow: () => void;
  showWindow: () => void;
  
  // Event listeners
  onTextAdded: (callback: (item: TextItem) => void) => () => void;
  onImageAdded: (callback: (item: ImageItem) => void) => () => void;
  onClearTextRequest: (callback: () => void) => () => void;
  onClearImageRequest: (callback: () => void) => () => void;
}

// Expose API to renderer
const clipboardAPI: ClipboardAPI = {
  // Data fetching
  getTextHistory: (limit?: number, offset?: number) => 
    ipcRenderer.invoke(IPC_CHANNELS.GET_TEXT_HISTORY, limit, offset),
  
  getImageHistory: (limit?: number, offset?: number) => 
    ipcRenderer.invoke(IPC_CHANNELS.GET_IMAGE_HISTORY, limit, offset),
  
  searchHistory: (query: string, type?: 'text' | 'image') => 
    ipcRenderer.invoke(IPC_CHANNELS.SEARCH_HISTORY, query, type),
  
  // Actions
  copyTextItem: (id: number) => 
    ipcRenderer.invoke(IPC_CHANNELS.COPY_TEXT_ITEM, id),
  
  copyImageItem: (id: number) => 
    ipcRenderer.invoke(IPC_CHANNELS.COPY_IMAGE_ITEM, id),
  
  deleteItem: (id: number, type: 'text' | 'image') => 
    ipcRenderer.invoke(IPC_CHANNELS.DELETE_ITEM, id, type),
  
  pinItem: (id: number, type: 'text' | 'image') => 
    ipcRenderer.invoke(IPC_CHANNELS.PIN_ITEM, id, type),
  
  clearTextHistory: () => 
    ipcRenderer.invoke(IPC_CHANNELS.CLEAR_TEXT_HISTORY),
  
  clearImageHistory: () => 
    ipcRenderer.invoke(IPC_CHANNELS.CLEAR_IMAGE_HISTORY),
  
  // App actions
  exportHistory: () => 
    ipcRenderer.invoke(IPC_CHANNELS.EXPORT_HISTORY),
  
  getSettings: () => 
    ipcRenderer.invoke(IPC_CHANNELS.GET_SETTINGS),
  
  toggleAutostart: (enabled: boolean) => 
    ipcRenderer.invoke(IPC_CHANNELS.TOGGLE_AUTOSTART, enabled),
  
  // Window control
  hideWindow: () => 
    ipcRenderer.send(IPC_CHANNELS.HIDE_WINDOW),
  
  showWindow: () => 
    ipcRenderer.send(IPC_CHANNELS.SHOW_WINDOW),
  
  // Event listeners with cleanup functions
  onTextAdded: (callback: (item: TextItem) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, item: TextItem) => callback(item);
    ipcRenderer.on(IPC_CHANNELS.CLIPBOARD_TEXT_ADDED, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.CLIPBOARD_TEXT_ADDED, handler);
  },
  
  onImageAdded: (callback: (item: ImageItem) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, item: ImageItem) => callback(item);
    ipcRenderer.on(IPC_CHANNELS.CLIPBOARD_IMAGE_ADDED, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.CLIPBOARD_IMAGE_ADDED, handler);
  },
  
  onClearTextRequest: (callback: () => void) => {
    const handler = () => callback();
    ipcRenderer.on('clipboard:clear-text-request', handler);
    return () => ipcRenderer.removeListener('clipboard:clear-text-request', handler);
  },
  
  onClearImageRequest: (callback: () => void) => {
    const handler = () => callback();
    ipcRenderer.on('clipboard:clear-image-request', handler);
    return () => ipcRenderer.removeListener('clipboard:clear-image-request', handler);
  },
};

// Expose to renderer
contextBridge.exposeInMainWorld('clipboardAPI', clipboardAPI);

// Type declaration for renderer
declare global {
  interface Window {
    clipboardAPI: ClipboardAPI;
  }
}
