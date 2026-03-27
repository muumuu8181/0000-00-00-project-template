import Database from 'better-sqlite3';
import path from 'path';

// Use a distinct database file for this app.
// In production, this would be an absolute path or from ENV.
const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'habit-challenge.db');

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Ensure tables exist on startup (simple migration)
// In a real app, use a migration tool like drizzle or prisma.
import fs from 'fs';

const schemaPath = path.join(process.cwd(), 'src', 'lib', 'schema.sql');

try {
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schema);
} catch (error) {
  console.error('Failed to load schema:', error);
}

export function query<T = any>(sql: string, params: any[] = []): T[] {
  return db.prepare(sql).all(...params) as T[];
}

export function execute(sql: string, params: any[] = []) {
  return db.prepare(sql).run(...params);
}
