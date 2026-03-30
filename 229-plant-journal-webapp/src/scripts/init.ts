import { init } from '../lib/schema';
import db from '../lib/db';

try {
  init();
  console.log('Database initialized successfully');

  // Verify tables exist
  const tables = db.prepare(`SELECT name FROM sqlite_master WHERE type='table'`).all();
  console.log('Tables:', tables);

} catch (error) {
  console.error('Failed to initialize database:', error);
  process.exit(1);
}
