# Architecture

## Overview

The Audit Log API is designed as a standalone microservice responsible for ingesting, securing, and retrieving audit logs. It follows a layered architecture pattern to separate concerns.

## Components

```mermaid
graph TD
    A[Client] -->|HTTP Request| B(FastAPI Router)
    B -->|Pydantic Models| C(Service Layer)
    C -->|SQLAlchemy| D(Database)
    C -->|Hash Computation| E(Cryptographic Module)
    D -->|Persist| F[Audit Logs Table]
```

### 1. API Layer (FastAPI)
- **Role**: Handles HTTP requests, authentication (future), and request/response validation.
- **Tools**: FastAPI, Pydantic.
- **Responsibilities**:
  - Deserialize JSON payloads.
  - Validate input using Pydantic schemas.
  - Convert exceptions to HTTP error responses.
  - Manage dependencies (DB sessions).

### 2. Service Layer
- **Role**: Core business logic.
- **Responsibilities**:
  - **Hashing**: Computes SHA-256 hash for each new entry.
  - **Chaining**: Retrieves the `current_hash` of the latest entry to use as the `previous_hash` for the new entry. This creates an immutable chain.
  - **Data Access**: Executes database queries using SQLAlchemy.
  - **Export**: Generates CSV output from query results.

### 3. Data Access Layer
- **Role**: Database interaction.
- **Tools**: SQLAlchemy (Async), Alembic.
- **Responsibilities**:
  - Maintain database schema and migrations.
  - Execute async queries.
  - Manage transactions.

## Design Decisions

### Asynchronous I/O
The service uses `async/await` throughout (FastAPI + `asyncpg`/`aiosqlite`). This ensures high throughput for I/O-bound operations like database writes and reads, allowing the service to handle many concurrent requests efficiently.

### Cryptographic Chaining
To ensure integrity, each log entry includes:
- `previous_hash`: The hash of the immediately preceding record.
- `current_hash`: `SHA256(timestamp + actor + action + resource + details + previous_hash)`

This structure means that modifying any historical record would invalidate the hash of all subsequent records, making tampering evident.

### Database Choice
- **SQLite (Default)**: Chosen for simplicity and ease of setup in development/testing.
- **PostgreSQL (Recommended Production)**: The use of SQLAlchemy makes switching to PostgreSQL straightforward by changing the `DATABASE_URL` and driver.

### JSON Details
The `details` field is stored as a JSON column (or Text in SQLite) to allow flexible, structured data for different types of audit events without schema changes.

## Future Improvements
- **Digital Signatures**: Sign hashes with a private key for non-repudiation.
- **Merkle Tree**: Use a Merkle Tree for efficient integrity verification of large datasets.
- **Archiving**: Move old logs to cold storage (S3) while maintaining hash links.
