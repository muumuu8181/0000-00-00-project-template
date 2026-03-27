import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import fs from 'fs';
import path from 'path';

let db: Database | null = null;

export const getDb = async (): Promise<Database> => {
  if (db) return db;

  const dbPath = process.env.DB_PATH || ':memory:';

  // Use generic Database type to avoid type issues with sqlite/sqlite3 mismatch in some environments
  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  await db.exec('PRAGMA foreign_keys = ON;');

  // Initialize schema
  // In a real app, we'd use migrations. Here we just ensure tables exist.
  // We try to read schema.sql from the same directory as this file.
  const schemaPath = path.join(__dirname, 'schema.sql');

  if (fs.existsSync(schemaPath)) {
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    await db.exec(schema);
  } else {
    // Fallback if file not found (e.g. strict build without copy)
    console.warn('schema.sql not found, creating tables manually if needed.');
    await db.exec(`
      CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        recurrence TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS invites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id INTEGER NOT NULL,
        email TEXT NOT NULL,
        status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'declined')),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE
      );
    `);
  }

  return db;
};

export const closeDb = async (): Promise<void> => {
  if (db) {
    await db.close();
    db = null;
  }
};
