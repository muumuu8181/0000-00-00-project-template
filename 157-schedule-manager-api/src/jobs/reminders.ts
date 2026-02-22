import cron from 'node-cron';
import { getDb } from '../db';
import { addMinutes, subMinutes } from 'date-fns';

export const initJobs = () => {
  // Run every minute to check for reminders
  cron.schedule('* * * * *', async () => {
    try {
        console.log('[Job] Checking for upcoming events to send reminders...');
        const db = await getDb();
        const now = new Date();
        const checkTime = addMinutes(now, 15); // Check for events starting in ~15 mins

        // Simple query for non-recurring events starting in the minute window
        // Real implementation would be more complex with recurrence expansion
        const startWindow = subMinutes(checkTime, 1).toISOString();
        const endWindow = addMinutes(checkTime, 1).toISOString();

        const events = await db.all<{title: string}[]>(
            `SELECT * FROM events WHERE start_time >= ? AND start_time <= ? AND recurrence IS NULL`,
            startWindow, endWindow
        );

        if (events.length > 0) {
            console.log(`[Job] Found ${events.length} upcoming events.`);
            // Mock sending reminders
            events.forEach(e => console.log(`[Mock Email] Reminder for event: ${e.title}`));
        }
    } catch (e) {
        console.error('[Job] Error in reminder job', e);
    }
  });
};
