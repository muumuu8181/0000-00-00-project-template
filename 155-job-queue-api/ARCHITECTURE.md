# Architecture

This project implements a simple HTTP-based job queue system using SQLite as the persistent storage.

## Components

1.  **Job Queue API (Express)**
    - Handles incoming requests to enqueue jobs, poll for jobs, and report job completion/failure.
    - Manages the SQLite connection and schema.
    - Uses Zod for validation of request data.

2.  **Job Queue Logic (Core)**
    - Implements the job state machine (pending -> processing -> completed/failed -> dead_letter).
    - Uses `better-sqlite3` for synchronous database interactions.
    - Implements atomic locking using SQLite transactions.

3.  **Database (SQLite)**
    - Stores job metadata, status, payload, and result.
    - Indexes on `status`, `type`, and `next_retry_at` for efficient polling.

## Component Diagram

```ascii
+-------------------+
|      Client       |
| (API Consumer)    |
+---------+---------+
          |
          v
+---------+---------+
|   Job Queue API   |
| (Node/Express)    |
+---------+---------+
          |
          v
+---------+---------+
|  SQLite Database  |
| (jobs table)      |
+---------+---------+
          ^
          |
+---------+---------+
|      Worker       |
| (Polls API)       |
+-------------------+
```

## Data Flow

1.  **Enqueue**:
    - Client sends POST /jobs.
    - API generates a UUID and inserts a record into the `jobs` table with `status = 'pending'`.
    - API returns the job ID.

2.  **Dequeue (Poll)**:
    - Worker sends GET /jobs/poll.
    - API queries for a job that is either:
        - `pending`
        - `failed` (and ready for retry based on `next_retry_at`)
    - API uses a transaction to select and immediately update the job status to `processing`.
    - API returns the job details.

3.  **Processing**:
    - Worker processes the job.
    - If successful, worker sends POST /jobs/:id/complete. API updates status to `completed` and stores the result.
    - If failed, worker sends POST /jobs/:id/fail with an error message. API updates status to `failed`, increments retry count, and calculates `next_retry_at`. If max retries are exceeded, status becomes `dead_letter`.

## Design Decisions

-   **SQLite with WAL Mode**: We use Write-Ahead Logging (WAL) for better concurrency and performance.
-   **Synchronous Transactions**: `better-sqlite3` allows us to run transactions synchronously, simplifying the locking logic without complex async/await handling within the transaction block itself (though the API handlers are async).
-   **No Redis**: By using SQLite transactions for locking (`UPDATE ... WHERE ... RETURNING` or explicit transaction blocks), we avoid the need for Redis, keeping the deployment simple.
-   **Exponential Backoff**: Retry intervals increase exponentially to prevent overwhelming the worker or external systems during outages.
