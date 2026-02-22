# Architecture

## Overview

The Webhook Inspector Webapp is a monolithic Next.js 15 application using the App Router. It integrates a lightweight SQLite database for persistence, allowing users to create sessions (Webhooks) and capture incoming HTTP requests.

## Component Diagram

```mermaid
graph TD
    User[Browser Client] -->|Next.js App Router| Frontend[React Components]
    Frontend -->|Fetch API| API[API Routes]
    API -->|better-sqlite3| DB[(SQLite Database)]
    External[External System] -->|POST /api/ingest/:id| API
```

## Data Flow

1.  **Webhook Creation**:
    -   User clicks "Create New Webhook".
    -   `POST /api/webhooks` creates a new record in `webhooks` table.
    -   Frontend redirects to `/webhook/[id]`.

2.  **Request Ingestion**:
    -   External system sends HTTP request to `/api/ingest/[id]`.
    -   `handleWebhook` middleware captures headers, body, query params.
    -   Stores data in `requests` table linked to `webhook_id`.
    -   Returns 200 OK.

3.  **Real-time Updates**:
    -   Frontend polls `/api/webhooks/[id]` every 3 seconds.
    -   Retrieves latest requests and updates the sidebar list.

4.  **Replay**:
    -   User clicks "Replay" on a specific request.
    -   `POST /api/requests/[requestId]/replay` is called with optional `targetUrl`.
    -   Backend retrieves original request data and executes a new `fetch` call.

## Database Schema

### `webhooks`
-   `id`: TEXT (UUID) - Primary Key
-   `name`: TEXT
-   `created_at`: TEXT (ISO8601)

### `requests`
-   `id`: TEXT (UUID) - Primary Key
-   `webhook_id`: TEXT (FK)
-   `method`: TEXT
-   `headers`: TEXT (JSON String)
-   `body`: TEXT
-   `query_params`: TEXT (JSON String)
-   `timestamp`: TEXT (ISO8601)

## Tech Stack Decisions

-   **Next.js 15**: Modern React framework with Server Actions/API Routes capabilities.
-   **SQLite (better-sqlite3)**: Zero-config, fast, file-based database ideal for standalone tools.
-   **Tailwind CSS**: Rapid UI development.
-   **Playwright**: Reliable E2E testing with browser automation.
