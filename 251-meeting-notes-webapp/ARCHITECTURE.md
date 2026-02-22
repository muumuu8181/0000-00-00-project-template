# Architecture

## Overview

The Meeting Notes Webapp is a Next.js 15 application using the App Router. It uses Prisma for database interaction (SQLite) and Tailwind CSS for styling.

## Component Structure

```mermaid
graph TD
    A[Root Layout] --> B[Dashboard Page]
    A --> C[Meeting Detail Page]
    B --> D[MeetingForm (Client)]
    C --> E[NoteEditor (Client)]
    C --> F[ActionItemList (Client)]
```

## Data Flow

1.  **Server Actions**: Data mutations (create meeting, add note, toggle action item) are handled via Server Actions in `src/lib/actions.ts`.
2.  **Server Components**: Pages (`page.tsx`, `meetings/[id]/page.tsx`) fetch data directly from the database using Prisma.
3.  **Client Components**: Interactivity (forms, toggles) is managed by client components (`MeetingForm`, `NoteEditor`, `ActionItemList`) which invoke server actions.
4.  **Revalidation**: `revalidatePath` is used after mutations to refresh the server components.

## Database Schema

-   **Meeting**: `id`, `title`, `date`, `createdAt`, `updatedAt`
-   **AgendaItem**: `id`, `content`, `meetingId`
-   **Note**: `id`, `content`, `meetingId`
-   **ActionItem**: `id`, `task`, `owner`, `dueDate`, `status`, `meetingId`

## Tech Stack Decisions

-   **Next.js 15**: Leverages Server Actions for seamless full-stack development without a separate API layer.
-   **Prisma**: Type-safe database access.
-   **SQLite**: Lightweight, zero-config database suitable for this application scale.
-   **Playwright**: Reliable E2E testing framework.
