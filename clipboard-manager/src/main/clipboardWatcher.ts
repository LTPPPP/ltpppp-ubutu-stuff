/**
 * Clipboard Watcher Module
 * Monitors system clipboard for changes and detects content type
 * 
 * Linux Clipboard Architecture:
 * - X11 uses CLIPBOARD and PRIMARY selections
 * - Electron's clipboard module reads from CLIPBOARD selection
 * - Images are read as NativeImage and converted to PNG buffer
 * - Text is read directly as UTF-8 string
 * 
 * Polling Strategy:
 * - Poll every 500ms for clipboard changes
 * - Compare content hash to detect actual changes
 * - Skip if app itself just wrote to clipboard (avoid loops)
 */

import { clipboard, nativeImage, NativeImage } from 'electron';
import { EventEmitter } from 'events';
import { createHash } from 'crypto';
import { getStorage } from './storage';
import { TextItem, ImageItem, ClipboardContentType } from '../shared/types';

// Constants
const POLL_INTERVAL_MS = 500;
const MAX_TEXT_LENGTH = 1_000_000; // 1MB text limit
const MAX_IMAGE_SIZE = 10_000_000; // 10MB image limit
const THUMBNAIL_SIZE = 200; // Thumbnail max dimension

export class ClipboardWatcher extends EventEmitter {
  private pollInterval: NodeJS.Timeout | null = null;
  private lastTextHash: string = '';
  private lastImageHash: string = '';
  private isWriting: boolean = false;
  private storage = getStorage();

  constructor() {
    super();
  }

  /**
   * Start watching clipboard
   */
  start(): void {
    if (this.pollInterval) return;

    // Initial read to set baseline
    this.readCurrentClipboard();

    // Start polling
    this.pollInterval = setInterval(() => {
      this.checkClipboard();
    }, POLL_INTERVAL_MS);

    console.log('[ClipboardWatcher] Started monitoring clipboard');
  }

  /**
   * Stop watching clipboard
   */
  stop(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
      console.log('[ClipboardWatcher] Stopped monitoring clipboard');
    }
  }

  /**
   * Read current clipboard to set initial hashes
   */
  private readCurrentClipboard(): void {
    const text = clipboard.readText();
    if (text) {
      this.lastTextHash = this.hashContent(text);
    }

    const image = clipboard.readImage();
    if (!image.isEmpty()) {
      const buffer = image.toPNG();
      this.lastImageHash = this.hashContent(buffer);
    }
  }

  /**
   * Check clipboard for changes
   */
  private checkClipboard(): void {
    // Skip if we just wrote to clipboard
    if (this.isWriting) return;

    // Check for image first (images can also contain text representation)
    const image = clipboard.readImage();
    if (!image.isEmpty()) {
      const buffer = image.toPNG();
      
      // Check size limit
      if (buffer.length > MAX_IMAGE_SIZE) {
        console.log('[ClipboardWatcher] Skipping large image:', buffer.length, 'bytes');
        return;
      }

      const hash = this.hashContent(buffer);
      
      if (hash !== this.lastImageHash) {
        this.lastImageHash = hash;
        this.handleNewImage(image, buffer, hash);
        return;
      }
    }

    // Check for text
    const text = clipboard.readText();
    if (text && text.trim().length > 0) {
      // Check size limit
      if (text.length > MAX_TEXT_LENGTH) {
        console.log('[ClipboardWatcher] Skipping large text:', text.length, 'chars');
        return;
      }

      const hash = this.hashContent(text);
      
      if (hash !== this.lastTextHash) {
        this.lastTextHash = hash;
        this.handleNewText(text, hash);
      }
    }
  }

  /**
   * Handle new text content
   */
  private handleNewText(content: string, hash: string): void {
    console.log('[ClipboardWatcher] New text detected:', content.substring(0, 50) + '...');

    const item = this.storage.addText(content, hash);
    
    if (item) {
      this.emit('text-added', item);
    } else {
      // Item already exists, emit update event
      this.emit('text-updated', hash);
    }
  }

  /**
   * Handle new image content
   */
  private handleNewImage(image: NativeImage, buffer: Buffer, hash: string): void {
    const size = image.getSize();
    console.log('[ClipboardWatcher] New image detected:', size.width, 'x', size.height);

    // Create thumbnail
    const thumbnail = this.createThumbnail(image);
    const thumbnailBuffer = thumbnail.toPNG();

    const item = this.storage.addImage(
      buffer,
      thumbnailBuffer,
      hash,
      size.width,
      size.height
    );

    if (item) {
      this.emit('image-added', item);
    } else {
      // Item already exists, emit update event
      this.emit('image-updated', hash);
    }
  }

  /**
   * Create thumbnail from image
   */
  private createThumbnail(image: NativeImage): NativeImage {
    const size = image.getSize();
    
    // Calculate thumbnail size maintaining aspect ratio
    let thumbWidth = THUMBNAIL_SIZE;
    let thumbHeight = THUMBNAIL_SIZE;
    
    if (size.width > size.height) {
      thumbHeight = Math.round((size.height / size.width) * THUMBNAIL_SIZE);
    } else {
      thumbWidth = Math.round((size.width / size.height) * THUMBNAIL_SIZE);
    }

    return image.resize({ width: thumbWidth, height: thumbHeight, quality: 'good' });
  }

  /**
   * Hash content for deduplication
   */
  private hashContent(content: string | Buffer): string {
    return createHash('sha256').update(content).digest('hex');
  }

  /**
   * Copy text to clipboard (from history)
   */
  copyText(content: string): void {
    this.isWriting = true;
    clipboard.writeText(content);
    this.lastTextHash = this.hashContent(content);
    
    // Reset flag after a short delay
    setTimeout(() => {
      this.isWriting = false;
    }, POLL_INTERVAL_MS + 100);
  }

  /**
   * Copy image to clipboard (from history)
   */
  copyImage(imagePath: string): void {
    this.isWriting = true;
    const image = nativeImage.createFromPath(imagePath);
    
    if (!image.isEmpty()) {
      clipboard.writeImage(image);
      const buffer = image.toPNG();
      this.lastImageHash = this.hashContent(buffer);
    }

    // Reset flag after a short delay
    setTimeout(() => {
      this.isWriting = false;
    }, POLL_INTERVAL_MS + 100);
  }

  /**
   * Get current clipboard content type
   */
  getCurrentContentType(): ClipboardContentType {
    const image = clipboard.readImage();
    if (!image.isEmpty()) return 'image';
    
    const text = clipboard.readText();
    if (text && text.trim().length > 0) return 'text';
    
    return 'none';
  }
}

// Export singleton instance
let watcherInstance: ClipboardWatcher | null = null;

export function getClipboardWatcher(): ClipboardWatcher {
  if (!watcherInstance) {
    watcherInstance = new ClipboardWatcher();
  }
  return watcherInstance;
}

export function stopClipboardWatcher(): void {
  if (watcherInstance) {
    watcherInstance.stop();
    watcherInstance = null;
  }
}
