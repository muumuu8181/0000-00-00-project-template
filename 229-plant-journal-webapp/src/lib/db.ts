import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'plant-journal.db');

// Use a global variable to store the database connection in development
// to prevent multiple connections during hot reloading.
declare global {
  var db: Database.Database | undefined;
}

let db: Database.Database;

if (process.env.NODE_ENV === 'production') {
  db = new Database(dbPath);
} else {
  if (!global.db) {
    global.db = new Database(dbPath);
  }
  db = global.db!;
}

db.pragma('journal_mode = WAL');

export default db;
