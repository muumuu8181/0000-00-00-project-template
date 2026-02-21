# Energy Monitor Integration

A Home Assistant custom integration for monitoring whole-home energy consumption via smart plugs and a clamp meter. Features include dashboard cards, cost calculation, and anomaly alerts.

## Features

- **Real-time Monitoring**: Monitor current power usage (W).
- **Energy Dashboard Integration**: Provides total energy (kWh) sensors compatible with the Energy Dashboard.
- **Cost Calculation**: Estimate costs based on configurable rates.
- **Anomaly Detection**: Alerts when power usage exceeds a defined threshold.

## Installation

1. Copy the `custom_components/energy_monitor` directory to your Home Assistant `config/custom_components/` directory.
2. Restart Home Assistant.
3. Add the integration via "Settings > Devices & Services > Add Integration".

## Configuration

During setup, you can configure:
- **Host**: The IP address of the energy monitor hub (simulated).
- **Cost per kWh**: Your electricity rate.
- **Power Threshold**: The wattage limit for anomaly alerts.

## Development

### Prerequisites

- Python 3.11+
- `make`

### Setup

```bash
pip install -r requirements.txt
```

### Testing

```bash
make test
```

### Linting & Formatting

```bash
make lint
make format
```
