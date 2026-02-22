# Architecture

## Component Structure

- **App Router (`src/app`)**:
    - `/`: Dashboard (List of plants)
    - `/new`: Add Plant Form
    - `/plants/[id]`: Plant Details & Logs
- **Components (`src/components`)**:
    - `Navbar`: Global navigation.
    - `ui/`: Reusable primitives (Card, Button, Input, etc.).
- **Lib (`src/lib`)**:
    - `db.ts`: SQLite connection (Singleton).
    - `actions.ts`: Server Actions for CRUD operations.
    - `schema.ts`: Database initialization logic.

## Data Flow

1.  **User Action**: User interacts with a form (e.g., Add Plant).
2.  **Server Action**: The form invokes a server action (`addPlant`).
3.  **Database**: The action validates input and updates SQLite via `better-sqlite3`.
4.  **Revalidation**: `revalidatePath` updates the cache.
5.  **UI Update**: The server component re-renders with fresh data.

## Database Schema

- **plants**: `id`, `name`, `species`, `watering_frequency`, `fertilizing_frequency`, `created_at`
- **logs**: `id`, `plant_id`, `type`, `note`, `photo_url`, `created_at`
