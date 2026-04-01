# Architecture

## Overview
The Travel Planner is a Next.js 15 application utilizing Server Actions for backend logic and Prisma with SQLite for data persistence.

## Components

### Frontend
- **App Router**: Uses file-based routing (`src/app`).
- **Pages**:
  - `page.tsx`: Dashboard (Server Component).
  - `trips/[id]/page.tsx`: Trip Details (Server Component).
- **Components**:
  - `CreateTripModal`: Client Component for trip creation.
  - `TripDetails`: Client Component managing tabs.
  - `ItinerarySection`, `AccommodationSection`, `BudgetSection`, `PackingSection`: Client Components for specific features.
  - `TripPdf`: Client Component for PDF generation.
- **UI**: Tailwind CSS with reusable components in `src/components/ui`.

### Backend
- **Server Actions**: `src/app/actions.ts` handles all mutations (create, update, delete).
- **Database**: SQLite via Prisma ORM (`prisma/schema.prisma`).

## Data Flow
1. User interacts with UI (e.g., adds activity).
2. Client Component calls Server Action (`addActivity`).
3. Server Action validates input and updates DB via Prisma.
4. Server Action calls `revalidatePath`.
5. Next.js re-renders the page with updated data.

## Diagram
```mermaid
graph TD
    User[User] -->|Interacts| UI[Frontend UI]
    UI -->|Calls| SA[Server Actions]
    SA -->|Read/Write| DB[(SQLite Database)]
    SA -->|Revalidate| UI
```
