import Database from 'better-sqlite3';
import { schema } from './schema';
import path from 'path';
import fs from 'fs';

const dbPath = process.env.DB_PATH || 'permissions.db';
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDb() {
  db.exec(schema);
}

export default db;
