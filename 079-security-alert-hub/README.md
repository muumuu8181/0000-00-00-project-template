# Security Alert Hub (079)

Centralizes home security events (motion, door sensors, camera alerts) into a timeline dashboard with alert deduplication, severity levels, and push notifications.

## Features
- **Alert Deduplication:** Merges repeated alerts within a time window.
- **Severity Logic:** Assigns severity (Low, Medium, High, Critical) based on time and sensor type.
- **Timeline Dashboard:** Visual history of alerts.
- **Lovelace Integration:** Generates YAML for Home Assistant dashboards.

## Installation
1. `make install`

## Usage
1. Start server: `make dev`
2. Dashboard: `http://localhost:8000`
3. API Docs: `http://localhost:8000/docs`

## Development
- `make test`: Run tests
- `make lint`: Check code quality
