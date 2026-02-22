# Architecture

## Overview

The 30-day Habit Challenge app is a Next.js 15 application using the App Router. It leverages Server Components for data fetching and Server Actions for data mutations, minimizing client-side JavaScript.

## Stack

-   **Frontend**: Next.js 15 (React 19 RC), Tailwind CSS, Lucide Icons.
-   **Backend**: Next.js Server Actions, Node.js runtime.
-   **Database**: SQLite (`better-sqlite3`), managed via `src/lib/db.ts`.
-   **Testing**: Playwright for E2E testing.

## Data Flow

1.  **Read**: Server Component -> `src/lib/db.ts` -> SQLite -> Render UI.
2.  **Write**: Client Component (Form) -> Server Action (`src/lib/actions.ts`) -> `src/lib/db.ts` -> SQLite -> `revalidatePath` -> UI Update.

## Directory Structure

-   `src/app`: Routes and pages.
-   `src/components/ui`: Reusable UI components (Button, Card, etc.).
-   `src/lib`: Database connection, schema, and utility functions.
-   `tests/e2e`: Playwright test specs.

## Database Schema

-   **users**: `id` (INTEGER PRIMARY KEY), `name` (TEXT)
-   **challenges**: `id` (INTEGER PRIMARY KEY), `name` (TEXT), `description` (TEXT), `duration` (INTEGER)
-   **habits**: `id` (INTEGER PRIMARY KEY), `challenge_id` (INTEGER FK), `name` (TEXT)
-   **participants**: `user_id` (FK), `challenge_id` (FK), `joined_at` (DATETIME)
-   **logs**: `id` (INTEGER PRIMARY KEY), `user_id` (FK), `habit_id` (FK), `completed_at` (DATETIME)
