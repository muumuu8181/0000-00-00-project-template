# Sleep Quality Tracker Integration for Home Assistant

Integrate sleep tracker data (Withings/Garmin/Apple Health) into Home Assistant. Adjust morning automations (lights, temperature, coffee) based on sleep quality score.

## Overview

This project provides a Python service that fetches sleep data (mocked or via API) and adjusts Home Assistant entities based on a "sleep score".

-   **Input**: Sleep Score (0-100)
-   **Logic**:
    -   Score < 60: Gentle wake up (warm light, soft music).
    -   Score 60-80: Normal routine.
    -   Score > 80: Energetic start (cool light, upbeat music).
-   **Output**: Calls Home Assistant Services (`light.turn_on`, `climate.set_temperature`, etc.).

## Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/sleep-quality-tracker-ha.git
    cd sleep-quality-tracker-ha
    ```

2.  Install dependencies:
    ```bash
    make install
    ```

3.  Configure environment:
    ```bash
    cp .env.example .env
    # Edit .env with your HA_URL and HA_TOKEN
    ```

## Usage

Run the service:
```bash
python3 src/main.py
```

## Development

-   Run tests: `make test`
-   Lint code: `make lint`
-   Check types: `make check`
-   Format code: `make format`

## License

MIT
