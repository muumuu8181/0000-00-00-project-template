# API Latency Monitor

A dashboard to track and analyze API endpoint latency (p50/p95/p99) over time.

## Overview

This application allows you to:
- Monitor multiple API endpoints.
- Visualize latency trends over the last 24 hours.
- Set thresholds for p50/p95/p99 latency.
- View per-endpoint detailed breakdowns.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS, Shadcn/ui (implied components)
- **Charts:** Recharts
- **Testing:** Playwright (E2E)

## Setup

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Run the development server:**
    ```bash
    npm run dev
    ```

3.  **Run tests:**
    ```bash
    make test
    ```

## Environment Variables

See `.env.example` for reference.

```bash
PORT=3000
```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for details on the system design.
