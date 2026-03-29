# Plant Watering Automation

This project is a standalone automation service that integrates with Home Assistant to manage plant watering based on soil moisture sensors and weather forecasts.

It acts as an intelligent controller that:
1.  Reads soil moisture levels from Home Assistant sensors.
2.  Checks weather forecasts via Home Assistant to skip watering if rain is expected.
3.  Controls a water pump via Home Assistant switches.
4.  Logs plant health history and watering events to a local SQLite database.
5.  Provides a simple web dashboard for monitoring.

## Requirements

*   Python 3.10+
*   A running Home Assistant instance with:
    *   Soil moisture sensors (e.g., ESPHome).
    *   A switch to control the water pump.
    *   A weather integration (e.g., Meteorologisk institutt).
    *   Long-lived access token.

## Setup

1.  Create a virtual environment:
    ```bash
    python -m venv venv
    source venv/bin/activate
    ```

2.  Install dependencies:
    ```bash
    make install
    ```

3.  Configure environment variables:
    ```bash
    cp .env.example .env
    # Edit .env with your Home Assistant URL, Token, and Entity IDs
    ```

## Usage

### Run the Service

Start the automation service and web dashboard:

```bash
make run
# or for development with auto-reload
make dev
```

The dashboard will be available at `http://localhost:8000`.

### Run Tests

```bash
make test
```

### Code Quality

Check linting and formatting:

```bash
make lint
make format
```

## Architecture

*   **src/manager.py**: Core logic engine. Runs periodically to check conditions.
*   **src/ha_client.py**: Client for Home Assistant REST API.
*   **src/database.py**: SQLite storage for history using `aiosqlite`.
*   **src/web.py**: FastAPI web server for the dashboard.
*   **esphome/**: Example configuration for ESP32 plant sensor firmware.

## License

MIT
