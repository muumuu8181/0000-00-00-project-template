# Travel Planner Webapp

A Next.js 15 application for planning trips.

## Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   make install
   ```
3. Initialize the database:
   ```bash
   make db-generate
   make db-push
   ```
4. Run the development server:
   ```bash
   make dev
   ```

## Features

- **Dashboard**: Create and manage trips.
- **Itinerary**: Add activities with dates and notes.
- **Accommodation**: Manage places to stay.
- **Budget**: Track expenses against a budget.
- **Packing List**: Checklist for travel items.
- **PDF Export**: Generate a printable itinerary.

## Testing

Run E2E tests with Playwright:
```bash
make test
```
