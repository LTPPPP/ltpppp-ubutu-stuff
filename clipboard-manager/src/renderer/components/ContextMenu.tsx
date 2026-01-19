/**
 * ContextMenu Component
 * Right-click context menu with custom actions
 */

import React, { useEffect, useRef } from 'react';

export interface ContextMenuItem {
    label?: string;
    onClick?: () => void;
    danger?: boolean;
    disabled?: boolean;
    type?: 'separator';
}

interface ContextMenuProps {
    x: number;
    y: number;
    items: ContextMenuItem[];
    onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, items, onClose }) => {
    const menuRef = useRef<HTMLDivElement>(null);

    // Adjust position to keep menu in viewport
    useEffect(() => {
        if (menuRef.current) {
            const menu = menuRef.current;
            const rect = menu.getBoundingClientRect();
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            // Adjust horizontal position
            if (x + rect.width > viewportWidth) {
                menu.style.left = `${viewportWidth - rect.width - 10}px`;
            }

            // Adjust vertical position
            if (y + rect.height > viewportHeight) {
                menu.style.top = `${viewportHeight - rect.height - 10}px`;
            }
        }
    }, [x, y]);

    // Close on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [onClose]);

    return (
        <div
            ref={menuRef}
            className="context-menu"
            style={{ left: x, top: y }}
            onClick={(e) => e.stopPropagation()}
        >
            {items.map((item, index) => {
                if (item.type === 'separator') {
                    return <div key={index} className="context-menu-separator" />;
                }

                return (
                    <div
                        key={index}
                        className={`context-menu-item ${item.danger ? 'danger' : ''} ${item.disabled ? 'disabled' : ''}`}
                        onClick={() => {
                            if (!item.disabled && item.onClick) {
                                item.onClick();
                                onClose();
                            }
                        }}
                        style={{
                            opacity: item.disabled ? 0.5 : 1,
                            cursor: item.disabled ? 'default' : 'pointer',
                        }}
                    >
                        {item.label}
                    </div>
                );
            })}
        </div>
    );
};

export default ContextMenu;
