# Adaptive Thermostat Blueprint

HA automation blueprint that adjusts thermostat setpoints based on outdoor weather forecast, occupancy, and time-of-use electricity pricing.

## Features
- **Adaptive Setpoint**: Adjusts temperature based on occupancy and electricity price.
- **Weather Integration**: Uses OpenWeatherMap API for weather data.
- **Eco Mode**: Automatically shifts setpoints when unoccupied to save energy.
- **Demand Response**: Reduces load during high electricity price periods.

## Setup
1. Copy `.env.example` to `.env` and fill in your OpenWeatherMap API key.
2. Install dependencies: `make install`.
3. Run the development server: `make dev`.
4. Access the UI at `http://localhost:5000`.

## Testing
Run `make test` to execute the test suite.
