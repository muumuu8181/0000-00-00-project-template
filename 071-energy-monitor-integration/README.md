# Energy Monitor Integration

Home Assistant custom integration for monitoring whole-home energy consumption via smart plugs and a clamp meter.

## Features

- **Energy Consumption Sensor**: Tracks total kWh.
- **Power Usage Sensor**: Tracks current W usage.
- **Cost Calculation**: Estimates cost based on configurable rate per kWh.
- **Anomaly Detection**: Alerts if power usage exceeds a threshold (e.g., > 2500W).

## Installation

1. Copy the `energy_monitor` folder inside `src/custom_components/` to your Home Assistant `config/custom_components/` directory.
2. Restart Home Assistant.
3. Go to **Settings** > **Devices & Services**.
4. Click **Add Integration** and search for "Energy Monitor".
5. Configure the host (use `simulate` for testing) and cost per kWh.

## Configuration

- **Host**: IP address of the energy monitor device or `simulate`.
- **Cost per kWh**: The cost of electricity in your currency (e.g., 0.15).

## Development

### Prerequisites

- Python 3.11+
- `make`

### Setup

```bash
make install
```

### Testing

```bash
make test
```

### Linting

```bash
make lint
```
