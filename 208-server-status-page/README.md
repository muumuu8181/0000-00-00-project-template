# Server Status Page

A public service status page with uptime history, incident logs, subscription, and admin controls.

## Features
- **Public Dashboard**: View real-time status of components.
- **Uptime History**: Visual 90-day uptime graph.
- **Incident Management**: Create and update incidents.
- **Subscriptions**: Users can subscribe to updates (email stored in DB).
- **Admin Panel**: Manage component status and create incidents.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (via Prisma)
- **Testing**: Playwright E2E

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

3. **Database Setup**
   Initialize the database and seed data:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000`.

## Testing

Run end-to-end tests with Playwright:
```bash
npx playwright install --with-deps chromium
npx playwright test
```

## Admin Access
Visit `/admin` to modify component status and create incidents.
(Note: No authentication is implemented for this demo).

## CI/CD
GitHub Actions workflow is configured in `.github/workflows/ci.yml` to run lint, build, and tests on push.
