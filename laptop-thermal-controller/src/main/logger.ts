/**
 * Logger - SQLite-based logging for temperature data
 */

import Database from 'better-sqlite3';
import * as path from 'path';
import { app } from 'electron';
import { TemperatureReading } from '../shared/types.js';

export class Logger {
  private db: Database.Database;
  private logInterval?: NodeJS.Timeout;
  private lastReading?: TemperatureReading;

  constructor(dbPath?: string) {
    const dbLocation = dbPath || path.join(app.getPath('userData'), 'thermal-controller.db');
    this.db = new Database(dbLocation);
    this.initializeDatabase();
  }

  /**
   * Initialize database schema
   */
  private initializeDatabase(): void {
    // Temperature log table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS temperature_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp INTEGER NOT NULL,
        cpu_temp REAL NOT NULL,
        gpu_temp REAL,
        ssd_temp REAL
      );
    `);

    // Create index for faster queries
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_temperature_log_timestamp 
      ON temperature_log(timestamp);
    `);

    // Settings table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    // Presets table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS presets (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        curve_json TEXT NOT NULL,
        description TEXT,
        created_at INTEGER NOT NULL
      );
    `);
  }

  /**
   * Log temperature reading
   */
  logTemperature(reading: TemperatureReading): void {
    try {
      const stmt = this.db.prepare(`
        INSERT INTO temperature_log (timestamp, cpu_temp, gpu_temp, ssd_temp)
        VALUES (?, ?, ?, ?)
      `);
      
      stmt.run(
        reading.timestamp,
        reading.cpu,
        reading.gpu || null,
        reading.ssd || null
      );
    } catch (error) {
      console.error('Failed to log temperature:', error);
    }
  }

  /**
   * Set last reading for auto-logging
   */
  setLastReading(reading: TemperatureReading): void {
    this.lastReading = reading;
  }

  /**
   * Start automatic logging (logs every minute)
   */
  startAutoLog(): void {
    // Log current reading if available
    if (this.lastReading) {
      this.logTemperature(this.lastReading);
    }

    // Log every minute
    this.logInterval = setInterval(() => {
      if (this.lastReading) {
        this.logTemperature(this.lastReading);
      }
    }, 60000); // 1 minute
  }

  /**
   * Stop automatic logging
   */
  stopAutoLog(): void {
    if (this.logInterval) {
      clearInterval(this.logInterval);
      this.logInterval = undefined;
    }
  }

  /**
   * Get temperature history
   */
  getHistory(startTime?: number, endTime?: number, limit?: number): TemperatureReading[] {
    try {
      let query = 'SELECT timestamp, cpu_temp as cpu, gpu_temp as gpu, ssd_temp as ssd FROM temperature_log';
      const conditions: string[] = [];
      const params: any[] = [];

      if (startTime) {
        conditions.push('timestamp >= ?');
        params.push(startTime);
      }

      if (endTime) {
        conditions.push('timestamp <= ?');
        params.push(endTime);
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }

      query += ' ORDER BY timestamp DESC';

      if (limit) {
        query += ' LIMIT ?';
        params.push(limit);
      }

      const stmt = this.db.prepare(query);
      const rows = stmt.all(...params) as any[];

      return rows.map(row => ({
        timestamp: row.timestamp,
        cpu: row.cpu,
        gpu: row.gpu || undefined,
        ssd: row.ssd || undefined,
      }));
    } catch (error) {
      console.error('Failed to get history:', error);
      return [];
    }
  }

  /**
   * Export history to CSV
   */
  exportToCSV(startTime?: number, endTime?: number): string {
    const history = this.getHistory(startTime, endTime);
    
    // CSV header
    const headers = ['timestamp', 'cpu_temp', 'gpu_temp', 'ssd_temp'];
    const lines = [headers.join(',')];

    // CSV rows
    for (const reading of history.reverse()) { // Reverse to chronological order
      const timestamp = new Date(reading.timestamp).toISOString();
      const row = [
        timestamp,
        reading.cpu.toFixed(2),
        reading.gpu?.toFixed(2) || '',
        reading.ssd?.toFixed(2) || '',
      ];
      lines.push(row.join(','));
    }

    return lines.join('\n');
  }

  /**
   * Clean old logs (older than days)
   */
  cleanOldLogs(days: number): void {
    try {
      const cutoffTime = Date.now() - (days * 24 * 60 * 60 * 1000);
      const stmt = this.db.prepare('DELETE FROM temperature_log WHERE timestamp < ?');
      const result = stmt.run(cutoffTime);
      console.log(`Cleaned ${result.changes} old log entries`);
    } catch (error) {
      console.error('Failed to clean old logs:', error);
    }
  }

  /**
   * Close database
   */
  close(): void {
    this.stopAutoLog();
    this.db.close();
  }
}
