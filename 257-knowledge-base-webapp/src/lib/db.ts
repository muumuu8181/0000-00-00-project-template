import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'kb.db');
const db = new Database(dbPath);

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');

export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS articles (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      tags TEXT NOT NULL, -- JSON array
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS history (
      id TEXT PRIMARY KEY,
      article_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      tags TEXT NOT NULL,
      changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(article_id) REFERENCES articles(id) ON DELETE CASCADE
    );

    -- FTS5 table for full-text search
    CREATE VIRTUAL TABLE IF NOT EXISTS articles_fts USING fts5(title, content, category, tags, content='articles', content_rowid='rowid');
  `);

  // Check if triggers exist, if not create them.
  // We wrap in a transaction or just try to create them.
  // SQLite IF NOT EXISTS for triggers is supported in newer versions,
  // but let's just run them as is (IF NOT EXISTS is standard now).

  db.exec(`
    CREATE TRIGGER IF NOT EXISTS articles_ai AFTER INSERT ON articles BEGIN
      INSERT INTO articles_fts(rowid, title, content, category, tags) VALUES (new.rowid, new.title, new.content, new.category, new.tags);
    END;

    CREATE TRIGGER IF NOT EXISTS articles_ad AFTER DELETE ON articles BEGIN
      INSERT INTO articles_fts(articles_fts, rowid, title, content, category, tags) VALUES('delete', old.rowid, old.title, old.content, old.category, old.tags);
    END;

    CREATE TRIGGER IF NOT EXISTS articles_au AFTER UPDATE ON articles BEGIN
      INSERT INTO articles_fts(articles_fts, rowid, title, content, category, tags) VALUES('delete', old.rowid, old.title, old.content, old.category, old.tags);
      INSERT INTO articles_fts(rowid, title, content, category, tags) VALUES (new.rowid, new.title, new.content, new.category, new.tags);
    END;
  `);
}

// Initialize on import to ensure tables exist
initDb();

export default db;
