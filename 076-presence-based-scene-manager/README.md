# Presence-Based Scene Manager

Manage complex Home Assistant scenes triggered by who is home, time of day, and recent activity.

## Features

- Tracks presence and scene activations.
- Suggests scenes based on historical patterns (time + presence).
- AppDaemon integration.

## Setup

1. Copy `.env.example` to `.env` and configure.
2. Install dependencies:
   ```bash
   make install
   ```

## Development

- Run tests: `make test`
- Lint code: `make lint`
- Format code: `make format`
- Type check: `make typecheck`
