import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import type { TimeUnit, MediaItem, CreateTimeUnitInput, UpdateTimeUnitInput } from './types';

const DB_PATH = path.join(process.cwd(), 'database', 'timeline.db');
const SCHEMA_PATH = path.join(process.cwd(), 'database', 'schema.sql');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
    db.exec(schema);
  }
  return db;
}

// TimeUnit queries

export function getAllTimeUnits(): TimeUnit[] {
  const database = getDb();
  const rows = database.prepare(
    'SELECT * FROM time_units ORDER BY timestamp DESC'
  ).all() as TimeUnit[];
  return rows.map(row => ({
    ...row,
    media: getMediaByTimeUnitId(row.id),
  }));
}

export function getTimeUnitById(id: number): TimeUnit | undefined {
  const database = getDb();
  const row = database.prepare('SELECT * FROM time_units WHERE id = ?').get(id) as TimeUnit | undefined;
  if (row) {
    row.media = getMediaByTimeUnitId(row.id);
  }
  return row;
}

export function createTimeUnit(input: CreateTimeUnitInput): TimeUnit {
  const database = getDb();
  const stmt = database.prepare(
    `INSERT INTO time_units (title, description, timestamp, location, latitude, longitude)
     VALUES (@title, @description, @timestamp, @location, @latitude, @longitude)`
  );
  const result = stmt.run({
    title: input.title,
    description: input.description || null,
    timestamp: input.timestamp,
    location: input.location || null,
    latitude: input.latitude || null,
    longitude: input.longitude || null,
  });
  return getTimeUnitById(result.lastInsertRowid as number)!;
}

export function updateTimeUnit(id: number, input: UpdateTimeUnitInput): TimeUnit | undefined {
  const database = getDb();
  const existing = getTimeUnitById(id);
  if (!existing) return undefined;

  const updates: Record<string, unknown> = {};
  const fields: string[] = [];

  for (const [key, value] of Object.entries(input)) {
    if (value !== undefined) {
      fields.push(`${key} = @${key}`);
      updates[key] = value;
    }
  }

  if (fields.length === 0) return existing;

  fields.push("updated_at = datetime('now', 'localtime')");
  updates.id = id;

  database.prepare(
    `UPDATE time_units SET ${fields.join(', ')} WHERE id = @id`
  ).run(updates);

  return getTimeUnitById(id);
}

export function deleteTimeUnit(id: number): boolean {
  const database = getDb();
  const timeUnit = getTimeUnitById(id);
  if (!timeUnit) return false;

  // Delete associated media files from disk
  if (timeUnit.media) {
    for (const media of timeUnit.media) {
      const filePath = path.join(process.cwd(), 'public', media.filepath);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }

  const result = database.prepare('DELETE FROM time_units WHERE id = ?').run(id);
  return result.changes > 0;
}

// Media queries

export function getMediaByTimeUnitId(timeUnitId: number): MediaItem[] {
  const database = getDb();
  return database.prepare(
    'SELECT * FROM media_items WHERE time_unit_id = ? ORDER BY order_num ASC'
  ).all(timeUnitId) as MediaItem[];
}

export function getMediaById(id: number): MediaItem | undefined {
  const database = getDb();
  return database.prepare('SELECT * FROM media_items WHERE id = ?').get(id) as MediaItem | undefined;
}

export function createMediaItem(
  timeUnitId: number,
  type: MediaItem['type'],
  filename: string,
  filepath: string,
  orderNum: number = 0
): MediaItem {
  const database = getDb();
  const stmt = database.prepare(
    `INSERT INTO media_items (time_unit_id, type, filename, filepath, order_num)
     VALUES (@time_unit_id, @type, @filename, @filepath, @order_num)`
  );
  const result = stmt.run({
    time_unit_id: timeUnitId,
    type,
    filename,
    filepath,
    order_num: orderNum,
  });
  return getMediaById(result.lastInsertRowid as number)!;
}

export function deleteMedia(id: number): boolean {
  const database = getDb();
  const media = getMediaById(id);
  if (!media) return false;

  const filePath = path.join(process.cwd(), 'public', media.filepath);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  const result = database.prepare('DELETE FROM media_items WHERE id = ?').run(id);
  return result.changes > 0;
}
