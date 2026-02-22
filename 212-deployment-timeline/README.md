# Deployment Timeline

Deployment history timeline: visualize deploys per environment, rollback events, duration trends, and failure rates. Compare deploy frequency across services.

## Setup

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    make install
    ```
3.  Run the development server:
    ```bash
    make dev
    ```
4.  Open [http://localhost:3000](http://localhost:3000) with your browser.

## Environment Variables

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

## Testing

Run E2E tests with Playwright:
```bash
make test
```

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details.
