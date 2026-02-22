import app from './app';
import { initDb } from './db';

const PORT = process.env.PORT || 3000;

try {
  initDb();
  console.log('Database initialized');
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
} catch (error) {
  console.error('Failed to start server:', error);
  process.exit(1);
}
