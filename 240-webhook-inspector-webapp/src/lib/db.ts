import Database from 'better-sqlite3';
import path from 'path';

const DB_NAME = 'webhook-inspector.db';

// Ensure the database file exists or will be created in the project root
const dbPath = path.join(process.cwd(), DB_NAME);

let dbInstance: Database.Database | null = null;

export function getDb() {
  if (dbInstance) return dbInstance;

  dbInstance = new Database(dbPath);
  dbInstance.pragma('journal_mode = WAL'); // Better concurrency

  // Initialize schema
  dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS webhooks (
      id TEXT PRIMARY KEY,
      name TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS requests (
      id TEXT PRIMARY KEY,
      webhook_id TEXT NOT NULL,
      method TEXT NOT NULL,
      headers TEXT NOT NULL, -- JSON
      body TEXT,
      query_params TEXT NOT NULL, -- JSON
      timestamp TEXT NOT NULL,
      FOREIGN KEY(webhook_id) REFERENCES webhooks(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_requests_webhook_id ON requests(webhook_id);
    CREATE INDEX IF NOT EXISTS idx_requests_timestamp ON requests(timestamp DESC);
  `);

  return dbInstance;
}
