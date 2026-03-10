# Architecture

## Overview
This application is built with Next.js 15 (App Router) using Server Components for data fetching and Server Actions for mutations.

## Data Flow
1. **Server Components (`page.tsx`)**: Fetch data directly from Prisma (SQLite).
2. **Client Components (`AdminClient.tsx`)**: Handle user interaction and call Server Actions (`actions.ts`).
3. **Server Actions (`actions.ts`)**: Perform mutations (update status, create incident) and revalidate paths (`revalidatePath`).
4. **Database (SQLite)**: Stores `Component`, `Incident`, `IncidentUpdate`, `ComponentHistory`, `Subscriber`.

## Component Diagram
```mermaid
graph TD
    User[End User] --> PublicPage[Public Status Page]
    PublicPage --> ServerActions[Server Actions]
    ServerActions --> Prisma[Prisma Client]
    Prisma --> SQLite[(SQLite DB)]

    Admin[Administrator] --> AdminPage[Admin Dashboard]
    AdminPage --> AdminClient[Admin Client Component]
    AdminClient --> ServerActions

    PublicPage --> UptimeGraph[Uptime Graph]
    PublicPage --> IncidentList[Incident List]
    PublicPage --> SubscribeForm[Subscribe Form]

    UptimeGraph -- Reads --> ComponentHistory
    IncidentList -- Reads --> IncidentWithUpdates
```

## Directory Structure
- `src/app`: App Router pages (`/`, `/admin`).
- `src/components`: Reusable UI components.
- `src/lib`: Shared logic (Prisma client, Server Actions).
- `prisma`: Database schema and seed data.
- `tests/e2e`: Playwright E2E tests.

## Key Decisions
- **Server Actions**: Simplifies API layer, no separate API routes needed for most operations.
- **SQLite**: Simple, embedded database perfect for status pages.
- **Tailwind CSS**: Rapid UI development.
- **Playwright**: Robust E2E testing simulating real browser interactions.
