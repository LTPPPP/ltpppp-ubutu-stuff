/**
 * TextTab Component - Simple, minimal UI
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FixedSizeList as List, ListChildComponentProps } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';
import { TextItem } from '../../shared/types';
import ContextMenu from '../components/ContextMenu';

interface TextTabProps {
    searchQuery: string;
    onItemDeleted: () => void;
    showToast: (message: string) => void;
}

interface ContextMenuState {
    visible: boolean;
    x: number;
    y: number;
    item: TextItem | null;
}

const TextTab: React.FC<TextTabProps> = ({ searchQuery, onItemDeleted, showToast }) => {
    const [items, setItems] = useState<TextItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [contextMenu, setContextMenu] = useState<ContextMenuState>({
        visible: false,
        x: 0,
        y: 0,
        item: null,
    });
    const [flashId, setFlashId] = useState<number | null>(null);
    const listRef = useRef<List>(null);

    // Load items
    const loadItems = useCallback(async () => {
        setLoading(true);
        try {
            if (searchQuery) {
                const result = await window.clipboardAPI.searchHistory(searchQuery, 'text');
                setItems(result.items as TextItem[]);
            } else {
                const result = await window.clipboardAPI.getTextHistory(100, 0);
                setItems(result.items);
            }
        } catch (error) {
            console.error('Failed to load text history:', error);
        } finally {
            setLoading(false);
        }
    }, [searchQuery]);

    useEffect(() => {
        loadItems();
    }, [loadItems]);

    // Listen for new items
    useEffect(() => {
        const unsub = window.clipboardAPI.onTextAdded((item: TextItem) => {
            setItems(prev => [item, ...prev]);
        });

        const unsubClear = window.clipboardAPI.onClearTextRequest(async () => {
            const count = await window.clipboardAPI.clearTextHistory();
            if (count > 0) {
                loadItems();
                showToast(`Cleared ${count} items`);
            }
        });

        return () => {
            unsub();
            unsubClear();
        };
    }, [loadItems, showToast]);

    // Copy item
    const handleCopy = async (item: TextItem) => {
        const success = await window.clipboardAPI.copyTextItem(item.id);
        if (success) {
            setFlashId(item.id);
            setTimeout(() => setFlashId(null), 300);
            showToast('Copied');
        }
    };

    // Right click
    const handleContextMenu = (e: React.MouseEvent, item: TextItem) => {
        e.preventDefault();
        setContextMenu({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            item,
        });
    };

    // Close context menu
    const closeContextMenu = () => {
        setContextMenu(prev => ({ ...prev, visible: false }));
    };

    // Pin item
    const handlePin = async () => {
        if (!contextMenu.item) return;
        await window.clipboardAPI.pinItem(contextMenu.item.id, 'text');
        setItems(prev => prev.map(i =>
            i.id === contextMenu.item!.id ? { ...i, pinned: !i.pinned } : i
        ));
        closeContextMenu();
    };

    // Delete item
    const handleDelete = async () => {
        if (!contextMenu.item) return;
        await window.clipboardAPI.deleteItem(contextMenu.item.id, 'text');
        setItems(prev => prev.filter(i => i.id !== contextMenu.item!.id));
        onItemDeleted();
        closeContextMenu();
        showToast('Deleted');
    };

    // Format time
    const formatTime = (timestamp: number): string => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'now';
        if (diffMins < 60) return `${diffMins}m`;
        if (diffHours < 24) return `${diffHours}h`;
        if (diffDays < 7) return `${diffDays}d`;
        return date.toLocaleDateString();
    };

    // Row renderer for virtual list
    const Row: React.FC<ListChildComponentProps> = ({ index, style }) => {
        const item = items[index];

        return (
            <div
                style={style}
                className={`clipboard-item ${item.pinned ? 'pinned' : ''} ${flashId === item.id ? 'copy-flash' : ''}`}
                onClick={() => handleCopy(item)}
                onContextMenu={(e) => handleContextMenu(e, item)}
            >
                <div className="item-content">
                    {item.pinned && <span className="pin-indicator">[pinned]</span>}
                    {item.content}
                </div>
                <div className="item-meta">
                    <span className="item-time">{formatTime(item.timestamp)}</span>
                </div>
            </div>
        );
    };

    // Close context menu on click outside
    useEffect(() => {
        const handleClick = () => closeContextMenu();
        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="empty-state">
                <h3 className="empty-title">
                    {searchQuery ? 'No matches' : 'No text history'}
                </h3>
                <p className="empty-description">
                    {searchQuery ? 'Try different keywords' : 'Copy some text to get started'}
                </p>
            </div>
        );
    }

    return (
        <>
            <AutoSizer>
                {({ height, width }) => (
                    <List
                        ref={listRef}
                        height={height}
                        width={width}
                        itemCount={items.length}
                        itemSize={72}
                        overscanCount={5}
                    >
                        {Row}
                    </List>
                )}
            </AutoSizer>

            {contextMenu.visible && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    onClose={closeContextMenu}
                    items={[
                        { label: 'Copy', onClick: () => contextMenu.item && handleCopy(contextMenu.item) },
                        { label: contextMenu.item?.pinned ? 'Unpin' : 'Pin', onClick: handlePin },
                        { type: 'separator' },
                        { label: 'Delete', onClick: handleDelete, danger: true },
                    ]}
                />
            )}
        </>
    );
};

export default TextTab;
