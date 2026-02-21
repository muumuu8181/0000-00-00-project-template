# 074 Air Quality Dashboard

Aggregates air quality data (PM2.5, CO2, VOC, humidity, temp) from multiple sensors into a unified Home Assistant dashboard with health recommendations and alerts.

## Features
- Aggregates data from mock sensors.
- Provides health recommendations.
- Triggers alerts for poor air quality.
- Includes a standalone dashboard for testing and visualization.
- Designed as a Home Assistant Custom Component.

## Setup
1. Copy `.env.example` to `.env`.
2. Install dependencies: `make install`.
3. Run tests: `make test`.
4. Run standalone dashboard: `make dev`.

## Home Assistant Integration
Copy `src/custom_components/air_quality_dashboard` to your Home Assistant `custom_components/` directory.

## Quality
- Python strict mode / type hints.
- ruff + black + mypy linting.
- Comprehensive unit tests.
