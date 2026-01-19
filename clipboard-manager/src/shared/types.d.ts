/**
 * Shared types for Clipboard Manager
 * Used by both Main and Renderer processes
 */
export interface ClipboardItem {
    id: number;
    hash: string;
    timestamp: number;
    pinned: boolean;
}
export interface TextItem extends ClipboardItem {
    content: string;
}
export interface ImageItem extends ClipboardItem {
    path: string;
    thumbnailPath: string;
    width: number;
    height: number;
    size: number;
}
export type ClipboardContentType = 'text' | 'image' | 'none';
export declare const IPC_CHANNELS: {
    readonly CLIPBOARD_TEXT_ADDED: "clipboard:text-added";
    readonly CLIPBOARD_IMAGE_ADDED: "clipboard:image-added";
    readonly GET_TEXT_HISTORY: "clipboard:get-text-history";
    readonly GET_IMAGE_HISTORY: "clipboard:get-image-history";
    readonly SEARCH_HISTORY: "clipboard:search-history";
    readonly COPY_TEXT_ITEM: "clipboard:copy-text-item";
    readonly COPY_IMAGE_ITEM: "clipboard:copy-image-item";
    readonly DELETE_ITEM: "clipboard:delete-item";
    readonly PIN_ITEM: "clipboard:pin-item";
    readonly CLEAR_TEXT_HISTORY: "clipboard:clear-text-history";
    readonly CLEAR_IMAGE_HISTORY: "clipboard:clear-image-history";
    readonly EXPORT_HISTORY: "app:export-history";
    readonly TOGGLE_AUTOSTART: "app:toggle-autostart";
    readonly GET_SETTINGS: "app:get-settings";
    readonly HIDE_WINDOW: "window:hide";
    readonly SHOW_WINDOW: "window:show";
};
export interface AppSettings {
    autoStart: boolean;
    maxHistoryItems: number;
    globalShortcut: string;
    theme: 'dark' | 'light';
}
export declare const DEFAULT_SETTINGS: AppSettings;
export type ItemType = 'text' | 'image';
export interface SearchParams {
    query: string;
    type?: ItemType;
    limit?: number;
    offset?: number;
}
export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    hasMore: boolean;
}
//# sourceMappingURL=types.d.ts.map