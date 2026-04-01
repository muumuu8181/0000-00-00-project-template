# Architecture

## Components

- **Layout:** Root Layout with Sidebar (`src/components/Sidebar.tsx`).
- **Pages:**
  - `/` - Dashboard (`src/app/page.tsx`).
  - `/contacts` - Contact List (`src/app/contacts/page.tsx`).
  - `/deals` - Deal Pipeline (`src/app/deals/page.tsx`).
- **Components:**
  - `KanbanBoard`: Client-side board using `dnd-kit`.
  - `Column`: Droppable container for deals.
  - `DealCard`: Draggable deal representation.
  - `ui/`: Shared components (`Button`, `Card`, `Input`, `Label`).

## Data Flow

1.  **Server Components:** Fetch initial data using Prisma directly.
    - Example: `DashboardPage` fetches counts and recent contacts.
2.  **Server Actions:** Handle mutations (Create, Update, Delete) and revalidate paths.
    - Example: `createContact` adds a contact and updates `/contacts`.
3.  **Client Components:** Handle interactivity (Drag & Drop, Forms).
    - Example: `KanbanBoard` optimistically updates UI, then calls `updateDealStatus` server action.

## Database Schema (Prisma)

- **Contact:** `id`, `name`, `email`, `phone`, `company`, `createdAt`.
- **Deal:** `id`, `title`, `value`, `status`, `contactId`.
- **Activity:** `id`, `type`, `description`, `date`, `dealId`.

## Tech Choices

- **Next.js 15:** Uses App Router for Server Components and Server Actions, simplifying data fetching and mutations.
- **dnd-kit:** Modern, accessible drag-and-drop library for React.
- **Tailwind CSS:** Utility-first CSS framework for rapid UI development.
- **SQLite:** Lightweight, embedded database, perfect for local development and simple deployment.
