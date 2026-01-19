/**
 * SQLite Storage Module
 * Handles all database operations for clipboard history
 * 
 * Database: ~/.config/clipboard-manager/clipboard.db
 * Images stored in: ~/.config/clipboard-manager/images/
 */

import Database from 'better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';
import { app } from 'electron';
import { TextItem, ImageItem, ItemType, SearchParams, PaginatedResponse } from '../shared/types';

// Constants
const MAX_HISTORY_ITEMS = 500;
const DB_FILENAME = 'clipboard.db';
const IMAGES_DIR = 'images';
const THUMBNAILS_DIR = 'thumbnails';

export class Storage {
  private db: Database.Database;
  private dataDir: string;
  private imagesDir: string;
  private thumbnailsDir: string;

  constructor() {
    // Setup data directory
    this.dataDir = path.join(app.getPath('userData'), 'clipboard-manager');
    this.imagesDir = path.join(this.dataDir, IMAGES_DIR);
    this.thumbnailsDir = path.join(this.dataDir, THUMBNAILS_DIR);

    // Ensure directories exist
    this.ensureDirectories();

    // Initialize database
    const dbPath = path.join(this.dataDir, DB_FILENAME);
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL'); // Better performance
    
    this.initializeTables();
  }

  private ensureDirectories(): void {
    [this.dataDir, this.imagesDir, this.thumbnailsDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  private initializeTables(): void {
    // Text history table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS text_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT NOT NULL,
        hash TEXT UNIQUE NOT NULL,
        timestamp INTEGER NOT NULL,
        pinned INTEGER DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS idx_text_timestamp ON text_history(timestamp DESC);
      CREATE INDEX IF NOT EXISTS idx_text_hash ON text_history(hash);
      CREATE INDEX IF NOT EXISTS idx_text_pinned ON text_history(pinned);
    `);

    // Image history table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS image_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        path TEXT NOT NULL,
        thumbnail_path TEXT NOT NULL,
        hash TEXT UNIQUE NOT NULL,
        timestamp INTEGER NOT NULL,
        pinned INTEGER DEFAULT 0,
        width INTEGER DEFAULT 0,
        height INTEGER DEFAULT 0,
        size INTEGER DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS idx_image_timestamp ON image_history(timestamp DESC);
      CREATE INDEX IF NOT EXISTS idx_image_hash ON image_history(hash);
      CREATE INDEX IF NOT EXISTS idx_image_pinned ON image_history(pinned);
    `);
  }

  // ============ TEXT OPERATIONS ============

  /**
   * Check if text with hash already exists
   */
  textExists(hash: string): boolean {
    const row = this.db.prepare('SELECT 1 FROM text_history WHERE hash = ?').get(hash);
    return !!row;
  }

  /**
   * Add new text item to history
   */
  addText(content: string, hash: string): TextItem | null {
    // Check for duplicate
    if (this.textExists(hash)) {
      // Update timestamp for existing item (move to top)
      this.db.prepare('UPDATE text_history SET timestamp = ? WHERE hash = ?')
        .run(Date.now(), hash);
      return null;
    }

    // Enforce max items limit - delete oldest unpinned
    this.enforceTextLimit();

    const timestamp = Date.now();
    const stmt = this.db.prepare(`
      INSERT INTO text_history (content, hash, timestamp, pinned)
      VALUES (?, ?, ?, 0)
    `);
    
    const result = stmt.run(content, hash, timestamp);
    
    return {
      id: result.lastInsertRowid as number,
      content,
      hash,
      timestamp,
      pinned: false,
    };
  }

  /**
   * Get text history with pagination
   */
  getTextHistory(limit = 50, offset = 0): PaginatedResponse<TextItem> {
    const countRow = this.db.prepare('SELECT COUNT(*) as total FROM text_history').get() as { total: number };
    const total = countRow.total;

    const rows = this.db.prepare(`
      SELECT id, content, hash, timestamp, pinned
      FROM text_history
      ORDER BY pinned DESC, timestamp DESC
      LIMIT ? OFFSET ?
    `).all(limit, offset) as Array<{ id: number; content: string; hash: string; timestamp: number; pinned: number }>;

    return {
      items: rows.map(row => ({
        id: row.id,
        content: row.content,
        hash: row.hash,
        timestamp: row.timestamp,
        pinned: row.pinned === 1,
      })),
      total,
      hasMore: offset + rows.length < total,
    };
  }

  /**
   * Search text history
   */
  searchText(query: string, limit = 50): TextItem[] {
    const rows = this.db.prepare(`
      SELECT id, content, hash, timestamp, pinned
      FROM text_history
      WHERE content LIKE ?
      ORDER BY pinned DESC, timestamp DESC
      LIMIT ?
    `).all(`%${query}%`, limit) as Array<{ id: number; content: string; hash: string; timestamp: number; pinned: number }>;

    return rows.map(row => ({
      id: row.id,
      content: row.content,
      hash: row.hash,
      timestamp: row.timestamp,
      pinned: row.pinned === 1,
    }));
  }

  /**
   * Get text item by ID
   */
  getTextById(id: number): TextItem | null {
    const row = this.db.prepare(`
      SELECT id, content, hash, timestamp, pinned
      FROM text_history WHERE id = ?
    `).get(id) as { id: number; content: string; hash: string; timestamp: number; pinned: number } | undefined;

    if (!row) return null;

    return {
      id: row.id,
      content: row.content,
      hash: row.hash,
      timestamp: row.timestamp,
      pinned: row.pinned === 1,
    };
  }

  private enforceTextLimit(): void {
    const countRow = this.db.prepare('SELECT COUNT(*) as count FROM text_history').get() as { count: number };
    
    if (countRow.count >= MAX_HISTORY_ITEMS) {
      // Delete oldest unpinned items
      this.db.prepare(`
        DELETE FROM text_history
        WHERE id IN (
          SELECT id FROM text_history
          WHERE pinned = 0
          ORDER BY timestamp ASC
          LIMIT ?
        )
      `).run(countRow.count - MAX_HISTORY_ITEMS + 1);
    }
  }

  // ============ IMAGE OPERATIONS ============

  /**
   * Check if image with hash already exists
   */
  imageExists(hash: string): boolean {
    const row = this.db.prepare('SELECT 1 FROM image_history WHERE hash = ?').get(hash);
    return !!row;
  }

  /**
   * Save image file and add to history
   */
  addImage(
    imageBuffer: Buffer,
    thumbnailBuffer: Buffer,
    hash: string,
    width: number,
    height: number
  ): ImageItem | null {
    // Check for duplicate
    if (this.imageExists(hash)) {
      // Update timestamp for existing item (move to top)
      this.db.prepare('UPDATE image_history SET timestamp = ? WHERE hash = ?')
        .run(Date.now(), hash);
      return null;
    }

    // Enforce max items limit
    this.enforceImageLimit();

    const timestamp = Date.now();
    const filename = `${timestamp}-${hash.substring(0, 8)}.png`;
    const imagePath = path.join(this.imagesDir, filename);
    const thumbnailPath = path.join(this.thumbnailsDir, `thumb-${filename}`);

    // Save image files
    fs.writeFileSync(imagePath, imageBuffer);
    fs.writeFileSync(thumbnailPath, thumbnailBuffer);

    const size = imageBuffer.length;

    const stmt = this.db.prepare(`
      INSERT INTO image_history (path, thumbnail_path, hash, timestamp, pinned, width, height, size)
      VALUES (?, ?, ?, ?, 0, ?, ?, ?)
    `);

    const result = stmt.run(imagePath, thumbnailPath, hash, timestamp, width, height, size);

    return {
      id: result.lastInsertRowid as number,
      path: imagePath,
      thumbnailPath,
      hash,
      timestamp,
      pinned: false,
      width,
      height,
      size,
    };
  }

  /**
   * Get image history with pagination
   */
  getImageHistory(limit = 50, offset = 0): PaginatedResponse<ImageItem> {
    const countRow = this.db.prepare('SELECT COUNT(*) as total FROM image_history').get() as { total: number };
    const total = countRow.total;

    const rows = this.db.prepare(`
      SELECT id, path, thumbnail_path, hash, timestamp, pinned, width, height, size
      FROM image_history
      ORDER BY pinned DESC, timestamp DESC
      LIMIT ? OFFSET ?
    `).all(limit, offset) as Array<{
      id: number;
      path: string;
      thumbnail_path: string;
      hash: string;
      timestamp: number;
      pinned: number;
      width: number;
      height: number;
      size: number;
    }>;

    return {
      items: rows.map(row => ({
        id: row.id,
        path: row.path,
        thumbnailPath: row.thumbnail_path,
        hash: row.hash,
        timestamp: row.timestamp,
        pinned: row.pinned === 1,
        width: row.width,
        height: row.height,
        size: row.size,
      })),
      total,
      hasMore: offset + rows.length < total,
    };
  }

  /**
   * Get image item by ID
   */
  getImageById(id: number): ImageItem | null {
    const row = this.db.prepare(`
      SELECT id, path, thumbnail_path, hash, timestamp, pinned, width, height, size
      FROM image_history WHERE id = ?
    `).get(id) as {
      id: number;
      path: string;
      thumbnail_path: string;
      hash: string;
      timestamp: number;
      pinned: number;
      width: number;
      height: number;
      size: number;
    } | undefined;

    if (!row) return null;

    return {
      id: row.id,
      path: row.path,
      thumbnailPath: row.thumbnail_path,
      hash: row.hash,
      timestamp: row.timestamp,
      pinned: row.pinned === 1,
      width: row.width,
      height: row.height,
      size: row.size,
    };
  }

  private enforceImageLimit(): void {
    const countRow = this.db.prepare('SELECT COUNT(*) as count FROM image_history').get() as { count: number };
    
    if (countRow.count >= MAX_HISTORY_ITEMS) {
      // Get items to delete
      const toDelete = this.db.prepare(`
        SELECT id, path, thumbnail_path FROM image_history
        WHERE pinned = 0
        ORDER BY timestamp ASC
        LIMIT ?
      `).all(countRow.count - MAX_HISTORY_ITEMS + 1) as Array<{
        id: number;
        path: string;
        thumbnail_path: string;
      }>;

      // Delete files and database records
      for (const item of toDelete) {
        try {
          if (fs.existsSync(item.path)) fs.unlinkSync(item.path);
          if (fs.existsSync(item.thumbnail_path)) fs.unlinkSync(item.thumbnail_path);
        } catch (e) {
          console.error('Error deleting image files:', e);
        }
        this.db.prepare('DELETE FROM image_history WHERE id = ?').run(item.id);
      }
    }
  }

  // ============ COMMON OPERATIONS ============

  /**
   * Delete item by ID and type
   */
  deleteItem(id: number, type: ItemType): boolean {
    if (type === 'text') {
      const result = this.db.prepare('DELETE FROM text_history WHERE id = ?').run(id);
      return result.changes > 0;
    } else {
      // Get image paths first
      const row = this.db.prepare('SELECT path, thumbnail_path FROM image_history WHERE id = ?')
        .get(id) as { path: string; thumbnail_path: string } | undefined;

      if (row) {
        // Delete files
        try {
          if (fs.existsSync(row.path)) fs.unlinkSync(row.path);
          if (fs.existsSync(row.thumbnail_path)) fs.unlinkSync(row.thumbnail_path);
        } catch (e) {
          console.error('Error deleting image files:', e);
        }
      }

      const result = this.db.prepare('DELETE FROM image_history WHERE id = ?').run(id);
      return result.changes > 0;
    }
  }

  /**
   * Toggle pin status
   */
  togglePin(id: number, type: ItemType): boolean {
    const table = type === 'text' ? 'text_history' : 'image_history';
    const result = this.db.prepare(`
      UPDATE ${table} SET pinned = CASE WHEN pinned = 1 THEN 0 ELSE 1 END WHERE id = ?
    `).run(id);
    return result.changes > 0;
  }

  /**
   * Clear all history by type (keeps pinned items)
   */
  clearHistory(type: ItemType): number {
    if (type === 'text') {
      const result = this.db.prepare('DELETE FROM text_history WHERE pinned = 0').run();
      return result.changes;
    } else {
      // Get image paths first
      const rows = this.db.prepare('SELECT path, thumbnail_path FROM image_history WHERE pinned = 0')
        .all() as Array<{ path: string; thumbnail_path: string }>;

      // Delete files
      for (const row of rows) {
        try {
          if (fs.existsSync(row.path)) fs.unlinkSync(row.path);
          if (fs.existsSync(row.thumbnail_path)) fs.unlinkSync(row.thumbnail_path);
        } catch (e) {
          console.error('Error deleting image files:', e);
        }
      }

      const result = this.db.prepare('DELETE FROM image_history WHERE pinned = 0').run();
      return result.changes;
    }
  }

  /**
   * Export all history to JSON
   */
  exportHistory(): { text: TextItem[]; images: ImageItem[] } {
    const textRows = this.db.prepare(`
      SELECT id, content, hash, timestamp, pinned FROM text_history ORDER BY timestamp DESC
    `).all() as Array<{ id: number; content: string; hash: string; timestamp: number; pinned: number }>;

    const imageRows = this.db.prepare(`
      SELECT id, path, thumbnail_path, hash, timestamp, pinned, width, height, size
      FROM image_history ORDER BY timestamp DESC
    `).all() as Array<{
      id: number;
      path: string;
      thumbnail_path: string;
      hash: string;
      timestamp: number;
      pinned: number;
      width: number;
      height: number;
      size: number;
    }>;

    return {
      text: textRows.map(row => ({
        id: row.id,
        content: row.content,
        hash: row.hash,
        timestamp: row.timestamp,
        pinned: row.pinned === 1,
      })),
      images: imageRows.map(row => ({
        id: row.id,
        path: row.path,
        thumbnailPath: row.thumbnail_path,
        hash: row.hash,
        timestamp: row.timestamp,
        pinned: row.pinned === 1,
        width: row.width,
        height: row.height,
        size: row.size,
      })),
    };
  }

  /**
   * Get data directory path
   */
  getDataDir(): string {
    return this.dataDir;
  }

  /**
   * Close database connection
   */
  close(): void {
    this.db.close();
  }
}

// Export singleton instance
let storageInstance: Storage | null = null;

export function getStorage(): Storage {
  if (!storageInstance) {
    storageInstance = new Storage();
  }
  return storageInstance;
}

export function closeStorage(): void {
  if (storageInstance) {
    storageInstance.close();
    storageInstance = null;
  }
}
