import db from './index';
import fs from 'fs';
import path from 'path';

const schemaPath = path.join(__dirname, 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf-8');

try {
  console.log('Running migrations...');
  db.exec(schema);
  console.log('Migrations completed successfully.');
} catch (err) {
  console.error('Migration failed:', err);
  process.exit(1);
}
