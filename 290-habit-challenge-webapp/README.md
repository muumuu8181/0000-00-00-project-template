# 290 Habit Challenge Webapp

A 30-day habit challenge application built with Next.js 15, TypeScript, Tailwind CSS, Playwright, and SQLite.

## Features

- Join habit challenges
- Log daily completions
- View team progress
- Earn badges (visual only for now)
- Social feed of completions

## Setup

1.  Install dependencies:
    ```bash
    npm install
    ```

2.  Seed the database:
    ```bash
    npm run seed
    ```

3.  Run development server:
    ```bash
    npm run dev
    ```

3.  Run tests:
    ```bash
    make test
    ```

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

(No external secrets are required for this SQLite-based version.)
