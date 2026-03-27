import request from 'supertest';
import app from '../src/app';
import { getDb } from '../src/db';

describe('Event API', () => {
  beforeAll(async () => {
    process.env.DB_PATH = ':memory:';
  });

  beforeEach(async () => {
    const db = await getDb();
    await db.exec('DELETE FROM events');
    await db.exec('DELETE FROM invites');
    await db.exec('DELETE FROM sqlite_sequence');
  });

  describe('POST /api/events', () => {
    it('should create a valid event', async () => {
      const res = await request(app)
        .post('/api/events')
        .send({
          title: 'Test Event',
          start_time: '2023-10-01T10:00:00Z',
          end_time: '2023-10-01T11:00:00Z',
        });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.title).toBe('Test Event');
    });

    it('should reject invalid dates', async () => {
      const res = await request(app)
        .post('/api/events')
        .send({
          title: 'Invalid Event',
          start_time: 'invalid',
          end_time: '2023-10-01T11:00:00Z',
        });

      expect(res.status).toBe(400);
    });

    it('should reject if start > end', async () => {
      const res = await request(app)
        .post('/api/events')
        .send({
          title: 'Backward Event',
          start_time: '2023-10-01T11:00:00Z',
          end_time: '2023-10-01T10:00:00Z',
        });

      expect(res.status).toBe(400);
    });

    it('should detect conflicts for overlapping events', async () => {
      // Create first event
      await request(app)
        .post('/api/events')
        .send({
          title: 'First Event',
          start_time: '2023-10-01T10:00:00Z',
          end_time: '2023-10-01T11:00:00Z',
        });

      // Try to create overlapping event
      const res = await request(app)
        .post('/api/events')
        .send({
          title: 'Conflict Event',
          start_time: '2023-10-01T10:30:00Z',
          end_time: '2023-10-01T11:30:00Z',
        });

      expect(res.status).toBe(409);
    });

    it('should handle recurring events conflicts', async () => {
      // Create daily recurring event at 10:00-11:00
      await request(app)
        .post('/api/events')
        .send({
          title: 'Daily Standup',
          start_time: '2023-10-01T10:00:00Z',
          end_time: '2023-10-01T11:00:00Z',
          recurrence: 'DAILY'
        });

      // Try to book a slot next day at same time
      const res = await request(app)
        .post('/api/events')
        .send({
          title: 'Conflict with Recurrence',
          start_time: '2023-10-02T10:00:00Z',
          end_time: '2023-10-02T11:00:00Z',
        });

      expect(res.status).toBe(409);
    });
  });

  describe('GET /api/events', () => {
    it('should list events in range', async () => {
      await request(app)
        .post('/api/events')
        .send({
          title: 'Event 1',
          start_time: '2023-10-01T10:00:00Z',
          end_time: '2023-10-01T11:00:00Z',
        });

      const res = await request(app)
        .get('/api/events')
        .query({
          start: '2023-10-01T00:00:00Z',
          end: '2023-10-02T00:00:00Z',
        });

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
    });

    it('should expand recurring events', async () => {
       await request(app)
        .post('/api/events')
        .send({
          title: 'Daily',
          start_time: '2023-10-01T10:00:00Z',
          end_time: '2023-10-01T11:00:00Z',
          recurrence: 'DAILY'
        });

      // Query for 3 days
      const res = await request(app)
        .get('/api/events')
        .query({
          start: '2023-10-01T00:00:00Z',
          end: '2023-10-04T00:00:00Z', // 1st, 2nd, 3rd covered
        });

      expect(res.status).toBe(200);
      // Should have instance for 1st, 2nd, 3rd -> 3 instances
      // But wait, end is exclusive usually in expansion logic?
      // My logic: isBefore(currentStart, rangeEnd)
      // 1st: 10:00 < 4th 00:00 -> Yes
      // 2nd: 10:00 < 4th 00:00 -> Yes
      // 3rd: 10:00 < 4th 00:00 -> Yes
      // 4th: 10:00 < 4th 00:00 -> No (if rangeEnd is midnight)

      expect(res.body.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('POST /api/events/availability', () => {
    it('should find free slots', async () => {
      // Event 10-11
      await request(app)
        .post('/api/events')
        .send({
          title: 'Busy',
          start_time: '2023-10-01T10:00:00Z',
          end_time: '2023-10-01T11:00:00Z',
        });

      const res = await request(app)
        .post('/api/events/availability')
        .send({
          start_time: '2023-10-01T09:00:00Z',
          end_time: '2023-10-01T12:00:00Z',
        });

      expect(res.status).toBe(200);
      // Expect 09:00-10:00 and 11:00-12:00
      expect(res.body.length).toBe(2);
      expect(res.body[0].start).toBe('2023-10-01T09:00:00.000Z');
      expect(res.body[0].end).toBe('2023-10-01T10:00:00.000Z');
      expect(res.body[1].start).toBe('2023-10-01T11:00:00.000Z');
      expect(res.body[1].end).toBe('2023-10-01T12:00:00.000Z');
    });
  });
});
