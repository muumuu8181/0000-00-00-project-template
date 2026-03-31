# Audit Log API

An immutable audit log service with cryptographic chaining, built with Python, FastAPI, and SQLAlchemy.

## Overview

The Audit Log API provides a secure, append-only storage for audit events. Each event is cryptographically linked to the previous one using SHA-256 hashing, ensuring the integrity of the log chain. This makes it suitable for compliance and security auditing where tamper-evidence is required.

Key features:
- **Immutable Storage**: Append-only log design.
- **Cryptographic Chaining**: Each entry contains a hash of its content and the previous entry's hash.
- **Filtering**: Query logs by actor, resource, and date range.
- **Export**: Download logs in CSV format.
- **Async API**: High-performance asynchronous API using FastAPI and SQLAlchemy.

## Installation

### Prerequisites
- Python 3.9+
- Make (optional, for convenience)

### Steps

1. Clone the repository and navigate to the directory:
   ```bash
   cd 150-audit-log-api
   ```

2. Install dependencies:
   ```bash
   make install
   # Or manually: pip install -e ".[dev]"
   ```

3. Initialize the database:
   By default, the application uses SQLite. The initial migration has been generated.
   ```bash
   alembic upgrade head
   ```

## Usage

### Running the Server

Start the development server:
```bash
make run
# Or: uvicorn src.main:app --reload
```
The API will be available at `http://localhost:8000`.
API Documentation (Swagger UI) is available at `http://localhost:8000/docs`.

### API Endpoints

#### Create a Log Entry
**POST** `/logs`

Request Body:
```json
{
  "actor": "alice",
  "action": "login",
  "resource": "system-dashboard",
  "details": {
    "ip": "192.168.1.10"
  }
}
```

Response:
```json
{
  "actor": "alice",
  "action": "login",
  "resource": "system-dashboard",
  "details": {
    "ip": "192.168.1.10"
  },
  "id": 1,
  "timestamp": "2023-10-27T10:00:00.123456+00:00",
  "previous_hash": "0000000000000000000000000000000000000000000000000000000000000000",
  "current_hash": "a1b2c3d4..."
}
```

#### List Logs
**GET** `/logs`

Query Parameters:
- `actor`: Filter by actor name.
- `resource`: Filter by resource name.
- `start_date`: Filter logs after this date (ISO format).
- `end_date`: Filter logs before this date (ISO format).
- `limit`: Max records to return (default 100).
- `offset`: Pagination offset.

#### Export to CSV
**GET** `/export`

Downloads a CSV file of the logs, supporting the same filters as the list endpoint.

## Examples

**Create a log:**
```bash
curl -X POST "http://localhost:8000/logs" \
     -H "Content-Type: application/json" \
     -d '{"actor": "bob", "action": "update", "resource": "file.txt", "details": {"size": 1024}}'
```

**Query logs for 'bob':**
```bash
curl "http://localhost:8000/logs?actor=bob"
```

## Configuration

Configuration is managed via environment variables. You can copy `.env.example` to `.env`.

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLAlchemy connection string | `sqlite+aiosqlite:///audit.db` |
| `API_HOST` | Host to bind the server | `0.0.0.0` |
| `API_PORT` | Port to bind the server | `8000` |

## Architecture

The system is built as a layered application:
- **API Layer (FastAPI)**: Handles HTTP requests, validation (Pydantic), and serialization.
- **Service Layer**: Contains business logic, including the cryptographic hashing and chaining.
- **Data Access Layer (SQLAlchemy)**: Manages database interactions asynchronously.
- **Database**: Stores the audit logs (SQLite by default, compatible with PostgreSQL/MySQL).

For detailed architecture, see [ARCHITECTURE.md](ARCHITECTURE.md).

## Development

Run tests:
```bash
make test
```

Lint code:
```bash
make lint
```
