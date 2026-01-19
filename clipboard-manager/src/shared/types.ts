/**
 * Shared types for Clipboard Manager
 * Used by both Main and Renderer processes
 */

// Base clipboard item interface
export interface ClipboardItem {
  id: number;
  hash: string;
  timestamp: number;
  pinned: boolean;
}

// Text clipboard item
export interface TextItem extends ClipboardItem {
  content: string;
}

// Image clipboard item
export interface ImageItem extends ClipboardItem {
  path: string;         // Full path to saved image
  thumbnailPath: string; // Path to thumbnail for grid view
  width: number;
  height: number;
  size: number;         // File size in bytes
}

// Clipboard content type detection
export type ClipboardContentType = 'text' | 'image' | 'none';

// IPC channel names for type-safe communication
export const IPC_CHANNELS = {
  // Clipboard events (main -> renderer)
  CLIPBOARD_TEXT_ADDED: 'clipboard:text-added',
  CLIPBOARD_IMAGE_ADDED: 'clipboard:image-added',
  
  // Data requests (renderer -> main)
  GET_TEXT_HISTORY: 'clipboard:get-text-history',
  GET_IMAGE_HISTORY: 'clipboard:get-image-history',
  SEARCH_HISTORY: 'clipboard:search-history',
  
  // Actions (renderer -> main)
  COPY_TEXT_ITEM: 'clipboard:copy-text-item',
  COPY_IMAGE_ITEM: 'clipboard:copy-image-item',
  DELETE_ITEM: 'clipboard:delete-item',
  PIN_ITEM: 'clipboard:pin-item',
  CLEAR_TEXT_HISTORY: 'clipboard:clear-text-history',
  CLEAR_IMAGE_HISTORY: 'clipboard:clear-image-history',
  
  // App actions
  EXPORT_HISTORY: 'app:export-history',
  TOGGLE_AUTOSTART: 'app:toggle-autostart',
  GET_SETTINGS: 'app:get-settings',
  
  // Window control
  HIDE_WINDOW: 'window:hide',
  SHOW_WINDOW: 'window:show',
} as const;

// Settings interface
export interface AppSettings {
  autoStart: boolean;
  maxHistoryItems: number;
  globalShortcut: string;
  theme: 'dark' | 'light';
}

// Default settings
export const DEFAULT_SETTINGS: AppSettings = {
  autoStart: false,
  maxHistoryItems: 500,
  globalShortcut: 'CommandOrControl+Alt+V',
  theme: 'dark',
};

// Database table types
export type ItemType = 'text' | 'image';

// Search parameters
export interface SearchParams {
  query: string;
  type?: ItemType;
  limit?: number;
  offset?: number;
}

// Pagination response
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  hasMore: boolean;
}
