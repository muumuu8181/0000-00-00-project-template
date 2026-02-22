import request from 'supertest';
import app from '../src/app';
import { initDb, getDb } from '../src/db';
import { JobQueue } from '../src/queue';

describe('API', () => {
  beforeEach(() => {
    initDb(':memory:');
  });

  it('should enqueue a job', async () => {
    const res = await request(app)
      .post('/jobs')
      .send({ type: 'test', payload: { foo: 'bar' } });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.status).toBe('pending');
  });

  it('should validate enqueue request', async () => {
    const res = await request(app)
      .post('/jobs')
      .send({ payload: {} });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('should poll a job', async () => {
    const queue = new JobQueue();
    queue.enqueue('test', { foo: 'bar' });

    const res = await request(app)
      .get('/jobs/poll')
      .query({ types: 'test' });

    expect(res.status).toBe(200);
    expect(res.body.id).toBeDefined();
    expect(res.body.status).toBe('processing');
  });

  it('should return 204 if no job available', async () => {
    const res = await request(app)
      .get('/jobs/poll');

    expect(res.status).toBe(204);
  });

  it('should complete a job', async () => {
    const queue = new JobQueue();
    const { id } = queue.enqueue('test', {});
    queue.dequeue();

    const res = await request(app)
      .post(`/jobs/${id}/complete`)
      .send({ result: { success: true } });

    expect(res.status).toBe(200);

    const job = queue.getJob(id);
    expect(job!.status).toBe('completed');
  });

  it('should fail a job', async () => {
    const queue = new JobQueue();
    const { id } = queue.enqueue('test', {});
    queue.dequeue();

    const res = await request(app)
      .post(`/jobs/${id}/fail`)
      .send({ error: 'Something went wrong' });

    expect(res.status).toBe(200);

    const job = queue.getJob(id);
    expect(job!.status).toBe('failed');
    expect(job!.last_error).toBe('Something went wrong');
  });

  it('should return 404 for non-existent job', async () => {
    const res = await request(app)
      .get('/jobs/non-existent-id');

    expect(res.status).toBe(404);
  });
});
