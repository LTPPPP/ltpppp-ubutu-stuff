/**
 * Main App Component
 * Simple, minimal UI with tabs and search
 */

import React, { useState, useEffect, useCallback } from 'react';
import TextTab from './pages/TextTab';
import ImageTab from './pages/ImageTab';
import { TextItem, ImageItem } from '../shared/types';

type TabType = 'text' | 'image';

interface Toast {
    id: number;
    message: string;
}

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<TabType>('text');
    const [searchQuery, setSearchQuery] = useState('');
    const [textCount, setTextCount] = useState(0);
    const [imageCount, setImageCount] = useState(0);
    const [toasts, setToasts] = useState<Toast[]>([]);

    // Load initial counts
    useEffect(() => {
        const loadCounts = async () => {
            try {
                const textHistory = await window.clipboardAPI.getTextHistory(1, 0);
                const imageHistory = await window.clipboardAPI.getImageHistory(1, 0);
                setTextCount(textHistory.total);
                setImageCount(imageHistory.total);
            } catch (error) {
                console.error('Failed to load counts:', error);
            }
        };

        loadCounts();
    }, []);

    // Subscribe to clipboard events
    useEffect(() => {
        const unsubText = window.clipboardAPI.onTextAdded((item: TextItem) => {
            setTextCount(prev => prev + 1);
            showToast('Text saved');
        });

        const unsubImage = window.clipboardAPI.onImageAdded((item: ImageItem) => {
            setImageCount(prev => prev + 1);
            showToast('Image saved');
        });

        return () => {
            unsubText();
            unsubImage();
        };
    }, []);

    // Toast notification
    const showToast = useCallback((message: string) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 2000);
    }, []);

    // Handle search
    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
    };

    // Clear history handlers
    const handleClearText = async () => {
        if (window.confirm('Clear all text history? Pinned items will be kept.')) {
            const count = await window.clipboardAPI.clearTextHistory();
            setTextCount(prev => prev - count);
            showToast(`Cleared ${count} items`);
        }
    };

    const handleClearImages = async () => {
        if (window.confirm('Clear all image history? Pinned items will be kept.')) {
            const count = await window.clipboardAPI.clearImageHistory();
            setImageCount(prev => prev - count);
            showToast(`Cleared ${count} items`);
        }
    };

    // Export history
    const handleExport = async () => {
        const success = await window.clipboardAPI.exportHistory();
        if (success) {
            showToast('Exported');
        }
    };

    // Update count when items are deleted
    const handleItemDeleted = (type: TabType) => {
        if (type === 'text') {
            setTextCount(prev => Math.max(0, prev - 1));
        } else {
            setImageCount(prev => Math.max(0, prev - 1));
        }
    };

    return (
        <div className="app-container">
            {/* Header with search */}
            <header className="app-header">
                <h1 className="app-title">LTPaste</h1>
                <div className="search-container">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={handleSearch}
                    />
                </div>
            </header>

            {/* Tabs */}
            <div className="tabs-container">
                <button
                    className={`tab-button ${activeTab === 'text' ? 'active' : ''}`}
                    onClick={() => setActiveTab('text')}
                >
                    Text ({textCount})
                </button>
                <button
                    className={`tab-button ${activeTab === 'image' ? 'active' : ''}`}
                    onClick={() => setActiveTab('image')}
                >
                    Images ({imageCount})
                </button>
            </div>

            {/* Content */}
            <div className="content-area">
                {activeTab === 'text' ? (
                    <TextTab
                        searchQuery={searchQuery}
                        onItemDeleted={() => handleItemDeleted('text')}
                        showToast={showToast}
                    />
                ) : (
                    <ImageTab
                        searchQuery={searchQuery}
                        onItemDeleted={() => handleItemDeleted('image')}
                        showToast={showToast}
                    />
                )}
            </div>

            {/* Actions bar */}
            <div className="actions-bar">
                <button
                    className="clear-btn"
                    onClick={activeTab === 'text' ? handleClearText : handleClearImages}
                >
                    Clear
                </button>
                <button className="export-btn" onClick={handleExport}>
                    Export
                </button>
            </div>

            {/* Toast notifications */}
            {toasts.map(toast => (
                <div key={toast.id} className="toast">
                    {toast.message}
                </div>
            ))}
        </div>
    );
};

export default App;
