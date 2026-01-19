"use strict";
/**
 * Shared types for Clipboard Manager
 * Used by both Main and Renderer processes
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_SETTINGS = exports.IPC_CHANNELS = void 0;
// IPC channel names for type-safe communication
exports.IPC_CHANNELS = {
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
};
// Default settings
exports.DEFAULT_SETTINGS = {
    autoStart: false,
    maxHistoryItems: 500,
    globalShortcut: 'CommandOrControl+Alt+V',
    theme: 'dark',
};
//# sourceMappingURL=types.js.map