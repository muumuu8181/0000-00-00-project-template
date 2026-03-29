# Simple Job Queue API

A robust, simple HTTP job queue system backed by SQLite, designed with a Bull-like pattern but without Redis.

## Overview

This project provides a lightweight job queue API where:
- Clients enqueue jobs via HTTP.
- Workers poll for jobs via HTTP.
- Jobs are stored in SQLite for persistence and reliability.
- Features include:
    - Atomic job locking.
    - Retry mechanism with exponential backoff.
    - Dead-letter queue for permanently failed jobs.

## Installation

1.  **Clone the repository:**
    ```bash
    git clone <repo-url>
    cd 155-job-queue-api
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    make install
    ```

3.  **Configure environment:**
    Copy `.env.example` to `.env`:
    ```bash
    cp .env.example .env
    ```
    Adjust `PORT` and `DB_PATH` if necessary.

## Usage

### Start the server
```bash
npm start
# or
make start
```

### API Endpoints

#### 1. Enqueue a Job
**POST** `/jobs`

Request Body:
```json
{
  "type": "email",
  "payload": { "to": "user@example.com", "subject": "Hello" },
  "options": {
    "max_retries": 5
  }
}
```

Response (201 Created):
```json
{
  "id": "uuid-string",
  "status": "pending",
  ...
}
```

#### 2. Poll for a Job
**GET** `/jobs/poll?types=email,image`

Response (200 OK):
```json
{
  "id": "uuid-string",
  "type": "email",
  "payload": { ... },
  ...
}
```
*Returns 204 No Content if no jobs are available.*

#### 3. Complete a Job
**POST** `/jobs/:id/complete`

Request Body:
```json
{
  "result": { "sent_at": "2023-01-01T12:00:00Z" }
}
```

#### 4. Fail a Job
**POST** `/jobs/:id/fail`

Request Body:
```json
{
  "error": "SMTP connection timeout"
}
```
*This triggers a retry if `retry_count < max_retries`. Otherwise, it moves the job to `dead_letter` status.*

#### 5. Get Job Status
**GET** `/jobs/:id`

Response:
```json
{
  "id": "uuid-string",
  "status": "failed",
  "retry_count": 1,
  "last_error": "SMTP connection timeout",
  ...
}
```

## Configuration

| Variable | Description | Default |
|---|---|---|
| `PORT` | The port the server listens on | 3000 |
| `DB_PATH` | Path to the SQLite database file | `queue.db` |

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed design documentation.

## Development

- **Run tests:** `make test`
- **Lint:** `make lint`
- **Build:** `make build`
