# Architecture

## System Overview

The application is a monolith built with Next.js 15, leveraging Server Components and Server Actions for a simplified architecture without a separate API layer.

## Components

```ascii
+-------------------------------------------------------+
|                   Client (Browser)                    |
+-------------------------------------------------------+
           |                        ^
           | HTTP / Server Actions  | HTML / JSON (RSC)
           v                        |
+-------------------------------------------------------+
|                   Next.js Server                      |
|                                                       |
|  +----------------+      +-------------------------+  |
|  | App Router     |      | Server Actions (Lib)    |  |
|  | (Pages/Layout) | <--> | (CRUD, Logic)           |  |
|  +----------------+      +-------------------------+  |
|                                     |                 |
|                                     v                 |
|                          +-------------------------+  |
|                          | SQLite Database (File)  |  |
|                          | (better-sqlite3)        |  |
|                          +-------------------------+  |
+-------------------------------------------------------+
```

## Data Flow

1.  **Read (View/List)**:
    -   User requests a page.
    -   Server Component calls DB functions directly.
    -   Data is rendered to HTML on the server.
    -   Sent to client.

2.  **Write (Create/Update)**:
    -   Client submits a form.
    -   Server Action is invoked.
    -   Input validation.
    -   DB transaction (update article + insert history).
    -   `revalidatePath` triggers cache invalidation.
    -   Client redirects or updates UI.

## Database Schema

-   **articles**: Stores current version of articles.
    -   `id`: UUID
    -   `title`, `content`, `category`, `tags`: Text
    -   `updated_at`: Timestamp
-   **history**: Stores past versions.
    -   Linked to `articles.id`.
    -   Snapshot of content at time of change.
-   **articles_fts**: Virtual table for Full-Text Search.
    -   Synchronized via SQL triggers.

## Directory Structure

-   `src/app`: Routes and Pages.
-   `src/components`: UI Components (Client/Server).
-   `src/lib`: Database and business logic.
-   `tests/e2e`: Playwright tests.
