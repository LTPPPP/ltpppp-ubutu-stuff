/**
 * ImageTab Component - Simple grid layout
 */

import React, { useState, useEffect, useCallback } from 'react';
import { ImageItem } from '../../shared/types';
import ContextMenu from '../components/ContextMenu';

interface ImageTabProps {
    searchQuery: string;
    onItemDeleted: () => void;
    showToast: (message: string) => void;
}

interface ContextMenuState {
    visible: boolean;
    x: number;
    y: number;
    item: ImageItem | null;
}

const ImageTab: React.FC<ImageTabProps> = ({ searchQuery, onItemDeleted, showToast }) => {
    const [items, setItems] = useState<ImageItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [contextMenu, setContextMenu] = useState<ContextMenuState>({
        visible: false,
        x: 0,
        y: 0,
        item: null,
    });

    // Load items
    const loadItems = useCallback(async () => {
        setLoading(true);
        try {
            const result = await window.clipboardAPI.getImageHistory(100, 0);
            setItems(result.items);
        } catch (error) {
            console.error('Failed to load image history:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadItems();
    }, [loadItems]);

    // Listen for new images
    useEffect(() => {
        const unsub = window.clipboardAPI.onImageAdded((item: ImageItem) => {
            setItems(prev => [item, ...prev]);
        });

        const unsubClear = window.clipboardAPI.onClearImageRequest(async () => {
            const count = await window.clipboardAPI.clearImageHistory();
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

    // Copy image
    const handleCopy = async (item: ImageItem) => {
        const success = await window.clipboardAPI.copyImageItem(item.id);
        if (success) {
            showToast('Copied');
        }
    };

    // Right click
    const handleContextMenu = (e: React.MouseEvent, item: ImageItem) => {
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
        await window.clipboardAPI.pinItem(contextMenu.item.id, 'image');
        setItems(prev => prev.map(i =>
            i.id === contextMenu.item!.id ? { ...i, pinned: !i.pinned } : i
        ));
        closeContextMenu();
    };

    // Delete item
    const handleDelete = async () => {
        if (!contextMenu.item) return;
        await window.clipboardAPI.deleteItem(contextMenu.item.id, 'image');
        setItems(prev => prev.filter(i => i.id !== contextMenu.item!.id));
        onItemDeleted();
        closeContextMenu();
        showToast('Deleted');
    };

    // Format file size
    const formatSize = (bytes: number): string => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
                <h3 className="empty-title">No images</h3>
                <p className="empty-description">Copy an image to get started</p>
            </div>
        );
    }

    return (
        <>
            <div className="image-grid" style={{ overflowY: 'auto', height: '100%', padding: '12px' }}>
                {items.map(item => (
                    <div
                        key={item.id}
                        className={`image-item ${item.pinned ? 'pinned' : ''}`}
                        onClick={() => handleCopy(item)}
                        onContextMenu={(e) => handleContextMenu(e, item)}
                    >
                        <img
                            className="image-thumbnail"
                            src={`file://${item.thumbnailPath}`}
                            alt=""
                            loading="lazy"
                        />
                        {item.pinned && <div className="image-pin-badge">P</div>}
                    </div>
                ))}
            </div>

            {contextMenu.visible && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    onClose={closeContextMenu}
                    items={[
                        { label: 'Copy', onClick: () => contextMenu.item && handleCopy(contextMenu.item) },
                        { label: contextMenu.item?.pinned ? 'Unpin' : 'Pin', onClick: handlePin },
                        { type: 'separator' },
                        { label: `${contextMenu.item?.width}x${contextMenu.item?.height}`, disabled: true },
                        { label: contextMenu.item ? formatSize(contextMenu.item.size) : '', disabled: true },
                        { type: 'separator' },
                        { label: 'Delete', onClick: handleDelete, danger: true },
                    ]}
                />
            )}
        </>
    );
};

export default ImageTab;
