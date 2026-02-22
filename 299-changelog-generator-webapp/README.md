# Changelog Generator Webapp

A web application to generate conventional changelogs from commit messages.

## Features
- Paste conventional commits.
- Auto-categorize into Added/Changed/Fixed/etc.
- Inline editing of generated changelog items.
- Export as Markdown.

## Tech Stack
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- conventional-commits-parser
- Playwright (E2E Testing)

## Setup

1. Install dependencies:
   ```bash
   make install
   # or
   npm install
   ```

2. Run development server:
   ```bash
   make dev
   # or
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000).

## Testing

Run E2E tests with Playwright:
```bash
make test
```

## Environment Variables

Copy `.env.example` to `.env` if needed (currently no secrets required).

## Screenshot
(A screenshot of the application will be generated in `playwright-report/` after running E2E tests)
