import app from './app';
import dotenv from 'dotenv';
import { getDb } from './db';
import { initJobs } from './jobs/reminders';

dotenv.config();

const PORT = process.env.PORT || 3000;

// Initialize DB before starting server
getDb().then(() => {
  // Start background jobs
  initJobs();

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database', err);
  process.exit(1);
});
