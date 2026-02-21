# Adaptive Thermostat Blueprint

This project contains a Home Assistant automation blueprint and a Python helper script to adaptively adjust thermostat setpoints based on:
- Outdoor weather forecast (OpenWeatherMap)
- Occupancy status
- Time-of-use electricity pricing

## Requirements
- Python 3.8+
- Home Assistant (optional, for blueprint usage)
- OpenWeatherMap API Key

## Setup
1. Copy `.env.example` to `.env` and fill in your API key.
2. Run `make install` to install dependencies.
3. Run `make test` to verify the installation.
