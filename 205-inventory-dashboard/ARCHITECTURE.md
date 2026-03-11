# Architecture

## Overview
The application follows a standard Next.js App Router architecture with API routes acting as the backend and React Server/Client Components for the frontend.

## Diagram
```ascii
[ Browser ] <--> [ Next.js App Router (Frontend) ]
                          |
                          v
                 [ API Routes (/api/...) ]
                          |
                          v
                 [ SQLite Database (better-sqlite3) ]
```

## Data Flow
1.  **Frontend**: React components fetch data from `/api/*` endpoints using `fetch`.
2.  **Backend**: API routes (`src/app/api/`) handle requests, interact with SQLite via `src/lib/db.ts`, and return JSON.
3.  **Database**: SQLite file (`inventory.sqlite`) stores `products` and `transactions`.

## Components
-   `src/components/ProductTable`: Displays inventory grid.
-   `src/components/ProductForm`: Modal/Form for add/edit.
-   `src/components/DashboardStats`: Summary cards.
-   `src/lib/db.ts`: Database connection and schema initialization.

## Testing
-   **E2E**: Playwright tests in `tests/e2e/` verify user flows against a running server.
