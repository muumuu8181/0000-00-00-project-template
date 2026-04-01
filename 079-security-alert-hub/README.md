# Security Alert Hub

Centralize home security events (motion, door sensors, camera alerts) into a timeline dashboard with alert deduplication, severity levels, and push notifications.

## Features

- **Centralized Alert Timeline**: View all security events in one place.
- **Alert Deduplication**: Intelligent suppression of repeated alerts (e.g., continuous motion).
- **Severity Levels**: Auto-classification of alerts (Info, Warning, Critical).
- **Home Assistant Integration**: Designed to receive webhooks from Home Assistant.

## Requirements

- Python 3.10+
- Flask
- SQLite

## Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   make install
   ```

## Running

Start the development server:

```bash
make dev
```

Visit `http://localhost:5000` to view the dashboard.

## Testing

Run tests:

```bash
make test
```

## Home Assistant Integration

See `ha_integration.yaml` for example automation and Lovelace configuration.
