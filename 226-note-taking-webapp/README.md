# Note Taking Webapp

A rich Markdown note-taking application built with Next.js 15, TypeScript, and SQLite.

## Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Initialize the database:
   ```bash
   npx prisma migrate dev --name init
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

## Environment Variables

- `DATABASE_URL`: Connection string for the SQLite database (e.g., `file:./dev.db`).

## Features

- **Rich Markdown Editor**: Write notes with rich text support.
- **Organization**: Group notes by notebooks and tags.
- **Full-Text Search**: Quickly find notes by content.
- **Pin Notes**: Keep important notes at the top.
- **Export**: Save notes as Markdown or PDF.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on components and data flow.

## Testing

Run E2E tests with Playwright:
```bash
make test
```
