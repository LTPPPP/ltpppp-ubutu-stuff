/**
 * Preset Manager - Manages fan curve presets
 */

import Database from 'better-sqlite3';
import { Preset, DEFAULT_PRESETS } from '../shared/types.js';
import { Logger } from './logger.js';

export class PresetManager {
  private db: Database.Database;
  private presets: Map<string, Preset> = new Map();

  constructor(logger: Logger) {
    // Use same database as logger
    this.db = (logger as any).db as Database.Database;
    this.loadPresets();
  }

  /**
   * Load presets from database
   */
  private loadPresets(): void {
    // First, ensure default presets exist
    this.ensureDefaultPresets();

    // Load from database
    try {
      const stmt = this.db.prepare('SELECT * FROM presets ORDER BY created_at');
      const rows = stmt.all() as any[];

      this.presets.clear();
      for (const row of rows) {
        const preset: Preset = {
          id: row.id,
          name: row.name,
          description: row.description || undefined,
          createdAt: row.created_at,
          curve: JSON.parse(row.curve_json),
        };
        this.presets.set(preset.id, preset);
      }
    } catch (error) {
      console.error('Failed to load presets:', error);
      // Fall back to defaults
      for (const preset of DEFAULT_PRESETS) {
        this.presets.set(preset.id, preset);
      }
    }
  }

  /**
   * Ensure default presets exist in database
   */
  private ensureDefaultPresets(): void {
    try {
      for (const preset of DEFAULT_PRESETS) {
        // Check if preset exists
        const stmt = this.db.prepare('SELECT id FROM presets WHERE id = ?');
        const existing = stmt.get(preset.id);

        if (!existing) {
          // Insert default preset
          const insertStmt = this.db.prepare(`
            INSERT INTO presets (id, name, curve_json, description, created_at)
            VALUES (?, ?, ?, ?, ?)
          `);
          insertStmt.run(
            preset.id,
            preset.name,
            JSON.stringify(preset.curve),
            preset.description || '',
            preset.createdAt
          );
        }
      }
    } catch (error) {
      console.error('Failed to ensure default presets:', error);
    }
  }

  /**
   * Get all presets
   */
  getAll(): Preset[] {
    return Array.from(this.presets.values());
  }

  /**
   * Get preset by ID
   */
  get(id: string): Preset | undefined {
    return this.presets.get(id);
  }

  /**
   * Save preset
   */
  save(preset: Preset): void {
    // Validate curve
    if (!preset.curve.points || preset.curve.points.length < 2) {
      throw new Error('Invalid fan curve: must have at least 2 points');
    }

    // Insert or update
    try {
      const stmt = this.db.prepare(`
        INSERT INTO presets (id, name, curve_json, description, created_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          curve_json = excluded.curve_json,
          description = excluded.description
      `);

      stmt.run(
        preset.id,
        preset.name,
        JSON.stringify(preset.curve),
        preset.description || '',
        preset.createdAt || Date.now()
      );

      // Update in-memory cache
      this.presets.set(preset.id, preset);
    } catch (error) {
      console.error('Failed to save preset:', error);
      throw error;
    }
  }

  /**
   * Delete preset (but not defaults)
   */
  delete(id: string): boolean {
    // Don't allow deleting default presets
    if (DEFAULT_PRESETS.find(p => p.id === id)) {
      throw new Error('Cannot delete default preset');
    }

    try {
      const stmt = this.db.prepare('DELETE FROM presets WHERE id = ?');
      const result = stmt.run(id);

      if (result.changes > 0) {
        this.presets.delete(id);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to delete preset:', error);
      throw error;
    }
  }

  /**
   * Duplicate preset
   */
  duplicate(id: string, newName: string): Preset {
    const original = this.get(id);
    if (!original) {
      throw new Error('Preset not found');
    }

    const newId = `preset_${Date.now()}`;
    const duplicated: Preset = {
      ...original,
      id: newId,
      name: newName,
      createdAt: Date.now(),
    };

    this.save(duplicated);
    return duplicated;
  }
}
