# Architecture

## Components

- **Frontend**: Next.js App Router (Server Components + Client Components)
- **Styling**: Tailwind CSS
- **Database**: SQLite (via Prisma)
- **Testing**: Playwright

## Data Flow

1. User interacts with UI (e.g., Add Item).
2. Server Action (`actions.ts`) is called.
3. Prisma writes to SQLite.
4. UI updates via `revalidatePath`.

## Directory Structure

- `src/app`: Routes
- `src/components`: UI components
- `src/lib`: Utilities (DB, helper functions)
