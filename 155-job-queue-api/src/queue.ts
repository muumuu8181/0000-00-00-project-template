import { v4 as uuidv4 } from 'uuid';
import { getDb } from './db';
import { Job, EnqueueOptions } from './types';

/**
 * Manages the job queue operations including enqueueing, dequeueing, completion, and failure handling.
 */
export class JobQueue {
  /**
   * Enqueues a new job.
   * @param type - The job type (e.g., 'email').
   * @param payload - The job payload (JSON serializable).
   * @param options - Enqueue options (max_retries).
   * @returns The created job.
   */
  enqueue(type: string, payload: any, options: EnqueueOptions = {}): Job {
    const db = getDb();
    const now = Date.now();
    const job: Job = {
      id: uuidv4(),
      type,
      payload,
      status: 'pending',
      created_at: now,
      updated_at: now,
      retry_count: 0,
      max_retries: options.max_retries ?? 3,
    };

    const stmt = db.prepare(`
      INSERT INTO jobs (id, type, payload, status, created_at, updated_at, retry_count, max_retries)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      job.id,
      job.type,
      JSON.stringify(job.payload),
      job.status,
      job.created_at,
      job.updated_at,
      job.retry_count,
      job.max_retries
    );

    return job;
  }

  /**
   * Dequeues the next available job, locking it for processing.
   * Uses an atomic UPDATE ... RETURNING statement to ensure safe concurrency.
   * @param supportedTypes - Optional array of job types to filter by.
   * @returns The dequeued job or null if none available.
   */
  dequeue(supportedTypes?: string[]): Job | null {
    const db = getDb();
    const now = Date.now();

    // Construct the subquery for finding the next job
    let subquery = `
        SELECT id FROM jobs
        WHERE ((status = 'pending')
           OR (status = 'failed' AND retry_count <= max_retries AND next_retry_at <= ?))
    `;
    const subqueryParams: any[] = [now]; // For subquery time check

    if (supportedTypes && supportedTypes.length > 0) {
        const placeholders = supportedTypes.map(() => '?').join(',');
        subquery += ` AND type IN (${placeholders})`;
        subqueryParams.push(...supportedTypes);
    }

    subquery += ` ORDER BY created_at ASC LIMIT 1`;

    const query = `
        UPDATE jobs
        SET status = 'processing', updated_at = ?
        WHERE id = (${subquery})
        RETURNING *
    `;

    // Params for update stmt: [now (for updated_at), ...subqueryParams (for subquery)]
    const stmt = db.prepare(query);
    const row = stmt.get(now, ...subqueryParams) as any;

    if (!row) return null;

    return {
      ...row,
      payload: JSON.parse(row.payload),
      result: row.result ? JSON.parse(row.result) : undefined
    };
  }

  /**
   * Marks a job as completed.
   * @param id - The job ID.
   * @param result - The result of the job.
   */
  complete(id: string, result: any): void {
    const db = getDb();
    const now = Date.now();
    const stmt = db.prepare(`
      UPDATE jobs
      SET status = 'completed', updated_at = ?, result = ?
      WHERE id = ?
    `);
    const info = stmt.run(now, JSON.stringify(result), id);
    if (info.changes === 0) {
      throw new Error(`Job ${id} not found`);
    }
  }

  /**
   * Marks a job as failed and schedules a retry or moves to dead-letter queue.
   * @param id - The job ID.
   * @param error - The error message.
   */
  fail(id: string, error: string): void {
    const db = getDb();
    const now = Date.now();

    const transaction = db.transaction(() => {
      const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as any;
      if (!job) throw new Error(`Job ${id} not found`);

      const newRetryCount = job.retry_count + 1;
      let newStatus = 'failed';
      let nextRetryAt = null;

      if (newRetryCount > job.max_retries) {
        newStatus = 'dead_letter';
      } else {
        // Exponential backoff
        const backoff = Math.pow(2, newRetryCount) * 1000;
        nextRetryAt = now + backoff;
      }

      const stmt = db.prepare(`
        UPDATE jobs
        SET status = ?, retry_count = ?, last_error = ?, next_retry_at = ?, updated_at = ?
        WHERE id = ?
      `);

      stmt.run(newStatus, newRetryCount, error, nextRetryAt, now, id);
    });

    transaction();
  }

  /**
   * Retrieves a job by ID.
   * @param id - The job ID.
   * @returns The job or null if not found.
   */
  getJob(id: string): Job | null {
    const db = getDb();
    const row = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as any;
    if (!row) return null;
    return {
      ...row,
      payload: JSON.parse(row.payload),
      result: row.result ? JSON.parse(row.result) : undefined
    };
  }
}
