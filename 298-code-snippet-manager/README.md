# Code Snippet Manager

A full-stack code snippet manager built with Next.js 15, TypeScript, SQLite, and Tailwind CSS.

## Features

- **Create, Read, Update, Delete (CRUD):** Manage your code snippets easily.
- **Syntax Highlighting:** Supports various languages with syntax highlighting.
- **Search:** Filter snippets by title, description, or tags.
- **Copy to Clipboard:** One-click copy functionality.
- **Export:** Export all snippets to a JSON file.
- **Responsive UI:** Built with Tailwind CSS for mobile and desktop.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Database:** SQLite (using `better-sqlite3`)
- **Styling:** Tailwind CSS + Lucide React icons
- **Testing:** Playwright (E2E)
- **Linting:** ESLint + Prettier

## Setup

1.  **Install dependencies:**
    ```bash
    npm install
    # or
    make install
    ```

2.  **Run Development Server:**
    ```bash
    npm run dev
    # or
    make dev
    ```
    Open [http://localhost:3000](http://localhost:3000) in your browser.

3.  **Run Tests:**
    ```bash
    npm run test
    # or
    make test
    ```

## Environment Variables

See `.env.example` for reference. The default SQLite database path is `./snippets.db`.

## Screenshots

(Add screenshots here)
