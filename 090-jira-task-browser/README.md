# Jira Task Browser

Browse, search, and update Jira tasks from Raycast. View assigned issues, transition statuses, log work, and open tickets in browser — keyboard-only workflow.

## Features

- View assigned issues
- Search for issues
- View issue details (status, priority, assignee, etc.)
- Transition issue status
- Log work
- Open issues in browser

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   Copy `.env.example` to `.env` (handled by Raycast preferences in production, but useful for local dev/mocking if needed).

   However, Raycast extensions use preferences defined in `package.json`.

3. Build and run:
   ```bash
   npm run dev
   ```

## Development

- Run tests: `make test` or `npm test`
- Lint: `npm run lint`
- Build: `npm run build`
