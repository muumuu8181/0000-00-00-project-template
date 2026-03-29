# Sleep Quality Tracker (Home Assistant Custom Component)

Integrates sleep tracker data (simulated for demonstration) into Home Assistant and adjusts morning automations based on sleep quality score.

## Features

- **Sleep Quality Sensor**: Reports a sleep score (0-100) based on simulated data (or adaptable API).
- **Morning Adjustment Service**: Provides a service `sleep_quality_tracker.apply_morning_adjustments` that takes the sleep score and triggers configured entities (lights, climate) with appropriate settings.
  - **Good Sleep (>80)**: Bright lights, strong coffee, standard temperature.
  - **Poor Sleep (<50)**: Soft lights, extra strong coffee, warmer temperature (+2°C).

## Installation

1. Copy the `custom_components/sleep_quality_tracker` directory to your Home Assistant `config/custom_components/` folder.
2. Restart Home Assistant.
3. Add the integration via "Devices & Services".

## Development

Requires Python 3.10+.

```bash
make install
make test
make lint
```

## Configuration

This component is configured via `configuration.yaml` (basic setup) or the UI (Config Flow - mocked).

```yaml
sleep_quality_tracker:
  api_key: "your_api_key"
```

## Testing

Run `make test` to execute the test suite using `pytest`.
