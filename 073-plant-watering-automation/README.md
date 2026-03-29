# 073-plant-watering-automation

Home Assistant integration for smart plant watering. Reads soil moisture sensors, checks weather forecasts to skip watering on rainy days, and logs plant health history.

## Features
- **Smart Watering:** Monitors soil moisture and waters only when necessary.
- **Weather Awareness:** Skips watering if rain is forecast.
- **Health Logging:** Logs watering events and plant health status to a SQLite database.
- **Home Assistant Integration:** Connects to Home Assistant via API to read sensors and control switches.

## Tech Stack
- Python 3.10+
- FastAPI (Web Interface)
- SQLite (Database)
- Home Assistant API (Integration)
- ESPHome (Firmware Config - see `esphome/` for examples)

## Usage

### Prerequisites
- Python 3.10+
- Home Assistant instance with API access enabled.

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   make install
   ```
3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your Home Assistant URL and Token
   ```

### Running
Start the service:
```bash
make dev
```
Access the dashboard at `http://localhost:8000`.

### Testing
Run tests:
```bash
make test
```

## License
MIT
