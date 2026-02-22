import 'dotenv/config';
import app from './app';
import { initDb } from './db';

const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.DB_PATH || 'queue.db';

// Initialize DB
try {
  initDb(DB_PATH);
  console.log(`Database initialized at ${DB_PATH}`);
} catch (error) {
  console.error('Failed to initialize database', error);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
