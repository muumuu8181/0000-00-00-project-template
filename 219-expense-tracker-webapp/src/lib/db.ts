import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from '../db/schema';

// Create a singleton connection if possible or just export factory
const sqlite = new Database('sqlite.db');
export const db = drizzle(sqlite, { schema });
