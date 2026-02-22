# Plant Journal Webapp 🌿

A simple plant care journal to track your plants, their care schedules, and health logs.

## Features

- **Dashboard**: View all your plants at a glance with their care schedules.
- **Add Plant**: Record new plants with species, watering, and fertilizing info.
- **Plant Details**: View detailed history and add logs.
- **Logging**: Record watering, fertilizing, health checks, and photos.
- **Delete**: Remove plants when needed.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (via `better-sqlite3`)
- **Testing**: Playwright
- **CI**: GitHub Actions

## Setup

1.  Install dependencies:
    ```bash
    npm install
    ```

2.  Run development server:
    ```bash
    npm run dev
    ```

3.  Open [http://localhost:3000](http://localhost:3000).

## Testing

Run E2E tests:
```bash
make test
```
