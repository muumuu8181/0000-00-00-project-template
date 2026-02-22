# Team Knowledge Base

A modern, fast, and simple knowledge base application for teams.

## Features

- **Create Articles**: Write articles using Markdown with syntax highlighting.
- **Organization**: Categorize and tag articles for easy discovery.
- **Search**: Full-text search and category filtering.
- **History**: Track edit history and revisions.
- **Related Articles**: Automatically suggests related content based on tags.

## Tech Stack

- **Framework**: Next.js 15 (App Router, Server Actions)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (better-sqlite3) with FTS5
- **Testing**: Playwright
- **Markdown**: react-markdown + remark-gfm

## Setup

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Run development server**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000).

3.  **Build for production**:
    ```bash
    npm run build
    npm start
    ```

## Testing

Run End-to-End tests with Playwright:

```bash
npx playwright test
```

## Environment Variables

See `.env.example`. No external secrets required for local SQLite.
