import db from '../src/db';
import fs from 'fs';
import path from 'path';

const schemaPath = path.join(__dirname, '../src/db/schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf-8');

beforeAll(() => {
  try {
    // Enable foreign keys
    db.pragma('foreign_keys = ON');
    // Apply schema
    db.exec(schema);
  } catch (err) {
    console.error('Failed to setup test DB:', err);
  }
});

afterAll(() => {
  // Close connection? better-sqlite3 handles it but specific close is good
  // However, db is a singleton module. Closing it might affect other tests if run in same worker?
  // Jest isolates modules per test file, so it should be fine.
  try {
    db.close();
  } catch (e) {
    // Ignore
  }
});

afterEach(() => {
  const tables = ['notifications', 'reports', 'votes', 'comments', 'users'];
  // Delete in order to respect FKs if cascade is restricted (though schema doesn't specify ON DELETE CASCADE explicitly, default is restriction)
  // Actually schema has FKs but no ON DELETE actions. So order matters.
  // Votes -> Comments, Reports -> Comments, Notifications -> Users.
  // Comments -> Users, Comments -> Comments (parent).
  // So: Votes, Reports, Notifications, Comments, Users.

  const clearTable = (table: string) => {
    try {
      db.prepare(`DELETE FROM ${table}`).run();
    } catch (e) {
      console.error(`Failed to clear ${table}:`, e);
    }
  };

  tables.forEach(clearTable);
});
