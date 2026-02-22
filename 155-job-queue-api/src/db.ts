import Database from 'better-sqlite3';

let db: Database.Database;

export function initDb(dbPath: string): Database.Database {
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      retry_count INTEGER DEFAULT 0,
      max_retries INTEGER DEFAULT 3,
      last_error TEXT,
      next_retry_at INTEGER,
      result TEXT
    )
  `);

  db.exec(`CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_jobs_type ON jobs(type)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_jobs_next_retry_at ON jobs(next_retry_at)`);

  return db;
}

export function getDb(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
}
