import Database from 'better-sqlite3';

const db = new Database('sqlite.db');

export const migrate = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      monthly_limit REAL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      description TEXT NOT NULL,
      date TEXT NOT NULL,
      category_id INTEGER,
      receipt_path TEXT,
      FOREIGN KEY(category_id) REFERENCES categories(id)
    );
  `);
  console.log('Migrations completed.');
};

if (require.main === module) {
  migrate();
}
