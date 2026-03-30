# Air Quality Dashboard

Aggregates air quality data (PM2.5, CO2, VOC, humidity, temp) from multiple sensors into a unified HA dashboard with health recommendations and alerts.

## Requirements

- Python 3.10+
- aiohttp

## Installation

```bash
make install
```

## Usage

### Standalone Dashboard

To run the standalone dashboard:

```bash
make dev
```

Visit `http://localhost:8080` in your browser.

### Home Assistant Integration

Copy the `src/custom_components/air_quality_dashboard` directory to your Home Assistant `custom_components` folder.

## Testing

```bash
make test
```
