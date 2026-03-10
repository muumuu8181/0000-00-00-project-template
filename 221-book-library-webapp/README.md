# Book Library Web Application

A Next.js 15 application for managing your personal book collection. Add books, track reading progress, and filter by status.

## Features

-   **Add Books**: Record title, author, genre, rating, and status.
-   **Reading Progress**: Track pages read (e.g., "120/300").
-   **Status Management**: Want to Read, Reading, Completed.
-   **Search & Filter**: Find books by title/author/genre or filter by reading status.
-   **Responsive Design**: Built with Tailwind CSS.

## Tech Stack

-   Next.js 15 (App Router)
-   TypeScript
-   Tailwind CSS
-   SQLite (Prisma ORM)
-   Playwright (E2E Testing)

## Setup

1.  **Install Dependencies**
    ```bash
    make install
    ```
    This will install npm packages, generate the Prisma client, and push the database schema.

2.  **Run Development Server**
    ```bash
    make dev
    ```
    Open [http://localhost:3000](http://localhost:3000) with your browser.

## Testing

Run the end-to-end tests with Playwright:

```bash
make test
```

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

The database is configured to use a local SQLite file (`dev.db`).

## License

MIT
