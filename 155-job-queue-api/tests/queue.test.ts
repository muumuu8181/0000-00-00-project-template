import { JobQueue } from '../src/queue';
import { initDb, getDb } from '../src/db';

describe('JobQueue', () => {
  beforeEach(() => {
    initDb(':memory:');
  });

  it('should enqueue a job', () => {
    const queue = new JobQueue();
    const job = queue.enqueue('test', { foo: 'bar' });
    expect(job.id).toBeDefined();
    expect(job.status).toBe('pending');
    expect(job.payload).toEqual({ foo: 'bar' });
  });

  it('should dequeue a job', () => {
    const queue = new JobQueue();
    queue.enqueue('test', { foo: 'bar' });
    const job = queue.dequeue();
    expect(job).toBeDefined();
    expect(job!.status).toBe('processing');
    expect(job!.payload).toEqual({ foo: 'bar' });
  });

  it('should dequeue with type filter', () => {
    const queue = new JobQueue();
    queue.enqueue('email', { id: 1 });
    queue.enqueue('image', { id: 2 });

    const job = queue.dequeue(['image']);
    expect(job).toBeDefined();
    expect(job!.type).toBe('image');
  });

  it('should complete a job', () => {
    const queue = new JobQueue();
    const { id } = queue.enqueue('test', { foo: 'bar' });
    queue.dequeue();
    queue.complete(id, { result: 'ok' });
    const job = queue.getJob(id);
    expect(job!.status).toBe('completed');
    expect(job!.result).toEqual({ result: 'ok' });
  });

  it('should retry a failed job with backoff', () => {
    const queue = new JobQueue();
    const { id } = queue.enqueue('test', {}, { max_retries: 3 });
    queue.dequeue();

    const startTime = Date.now();
    queue.fail(id, 'error 1');

    let job = queue.getJob(id);
    expect(job!.status).toBe('failed');
    expect(job!.retry_count).toBe(1);
    expect(job!.next_retry_at).toBeGreaterThan(startTime);

    // Should not dequeue immediately
    expect(queue.dequeue()).toBeNull();
  });

  it('should process a retried job after backoff', () => {
    const queue = new JobQueue();
    const { id } = queue.enqueue('test', {}, { max_retries: 3 });
    queue.dequeue();
    queue.fail(id, 'error 1');

    // Manually fast-forward time in DB
    const db = getDb();
    db.prepare('UPDATE jobs SET next_retry_at = 0 WHERE id = ?').run(id);

    const job = queue.dequeue();
    expect(job).toBeDefined();
    expect(job!.id).toBe(id);
    expect(job!.status).toBe('processing');
  });

  it('should dead-letter a job after max retries', () => {
    const queue = new JobQueue();
    const { id } = queue.enqueue('test', {}, { max_retries: 1 });
    queue.dequeue();
    queue.fail(id, 'error 1');

    // Retry 1
    const db = getDb();
    db.prepare('UPDATE jobs SET next_retry_at = 0 WHERE id = ?').run(id);

    const job = queue.dequeue();
    expect(job).toBeDefined();
    expect(job!.id).toBe(id);

    queue.fail(id, 'error 2');

    const failedJob = queue.getJob(id);
    expect(failedJob!.status).toBe('dead_letter');
  });
});
