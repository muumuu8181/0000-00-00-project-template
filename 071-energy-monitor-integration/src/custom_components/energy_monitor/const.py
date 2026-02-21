"""Constants for the Energy Monitor integration."""

from typing import Final

DOMAIN: Final = "energy_monitor"

CONF_HOST: Final = "host"
CONF_COST_PER_KWH: Final = "cost_per_kwh"
CONF_ANOMALY_THRESHOLD: Final = "anomaly_threshold"

DEFAULT_HOST: Final = "192.168.1.100"
DEFAULT_COST_PER_KWH: Final = 0.15
DEFAULT_ANOMALY_THRESHOLD: Final = 3000

PLATFORMS: Final = ["sensor", "binary_sensor"]
