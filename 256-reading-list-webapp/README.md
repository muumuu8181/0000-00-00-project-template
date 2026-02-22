# Reading List Manager

A simple reading list manager built with Next.js 15, Tailwind CSS, Playwright, and SQLite.

## Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Initialize Database:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
4. Run Development Server:
   ```bash
   npm run dev
   ```

## Environment Variables

- `DATABASE_URL`: Connection string for SQLite (default: `file:./dev.db`).

## Testing

Run E2E tests with Playwright:
```bash
npx playwright install --with-deps chromium
npm run test
```
Screenshots of failures will be saved in `test-results/`.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md).

## Screenshots

- **Dashboard**: Shows stats (Total, Reading, Done, Weekly Goal) and the list of items.
- **Add Item**: A form to add title, URL, status, tags, and notes.
- **Edit Item**: Click the edit icon to modify details inline.
