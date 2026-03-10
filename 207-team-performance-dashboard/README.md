# Team Performance Dashboard

A comprehensive dashboard for visualizing team engineering metrics, built with Next.js 15, Recharts, and Tailwind CSS.

## Features

- **Sprint Velocity**: Visualizes commitment vs. actual velocity per sprint.
- **PR Review Turnaround**: Tracks average time to review PRs over time.
- **Deployment Frequency**: Shows deployment counts per week.
- **Individual Contributions**: Summarizes commits and PR activity per team member.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Testing**: Playwright (E2E)

## Setup

1.  **Install Dependencies**:
    ```bash
    make install
    ```

2.  **Run Development Server**:
    ```bash
    make dev
    ```
    Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

3.  **Run Tests**:
    ```bash
    make test
    ```
    This will run Playwright E2E tests against the development server.

## Environment Variables

Copy `.env.example` to `.env.local` if you need to override any defaults.

## Project Structure

- `src/app`: Next.js App Router pages and layouts.
- `src/components`: Reusable UI components and specific chart components.
- `src/lib`: Utilities, types, and mock data generation.
- `tests/e2e`: Playwright test specifications.

## License

MIT
