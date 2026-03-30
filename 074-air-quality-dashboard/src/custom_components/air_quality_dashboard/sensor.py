import logging
import random
from datetime import timedelta
from typing import Optional

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.typing import StateType

from ...core import AirQualityAggregator, SensorData

_LOGGER = logging.getLogger(__name__)

SCAN_INTERVAL = timedelta(seconds=60)


async def async_setup_entry(
    hass: HomeAssistant,
    config_entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up the Air Quality Dashboard sensor platform."""
    aggregator = AirQualityAggregator()

    # In a real scenario, we might subscribe to state changes of other sensors here.
    # For this demo, we simulate data generation inside the sensor update.

    sensors = [
        AirQualityMetricSensor(
            aggregator, "Aggregated PM2.5", "µg/m³", "pm25", SensorDeviceClass.PM25
        ),
        AirQualityMetricSensor(
            aggregator, "Aggregated CO2", "ppm", "co2", SensorDeviceClass.CO2
        ),
        AirQualityMetricSensor(
            aggregator,
            "Aggregated VOC",
            "ppb",
            "voc",
            SensorDeviceClass.VOLATILE_ORGANIC_COMPOUNDS,
        ),
        AirQualityMetricSensor(
            aggregator,
            "Aggregated Temperature",
            "°C",
            "temperature",
            SensorDeviceClass.TEMPERATURE,
        ),
        AirQualityMetricSensor(
            aggregator,
            "Aggregated Humidity",
            "%",
            "humidity",
            SensorDeviceClass.HUMIDITY,
        ),
        AirQualityHealthSensor(
            aggregator, "Air Health Level", None, "health_level", None
        ),
    ]

    async_add_entities(sensors, update_before_add=True)


class AirQualityBaseSensor(SensorEntity):
    """Base class for Air Quality sensors."""

    def __init__(
        self,
        aggregator: AirQualityAggregator,
        name: str,
        unit: Optional[str],
        metric_key: str,
        device_class: Optional[SensorDeviceClass],
    ) -> None:
        self._aggregator = aggregator
        self._name = name
        self._unit = unit
        self._metric_key = metric_key
        self._attr_device_class = device_class
        self._attr_state_class = SensorStateClass.MEASUREMENT if unit else None
        self._attr_unique_id = f"air_quality_dashboard_{metric_key}"
        self._state: StateType = None

    @property
    def name(self) -> str:
        return self._name

    @property
    def native_unit_of_measurement(self) -> Optional[str]:
        return self._unit

    @property
    def native_value(self) -> StateType:
        return self._state

    def _simulate_update(self) -> None:
        """Simulate adding data to the aggregator."""
        # This is a shared aggregator instance, so multiple sensors updating it
        # is redundant but harmless for simulation.
        # We'll just generate one reading per update cycle.

        # Simulate sensor readings
        pm25 = random.uniform(5, 40)
        co2 = random.uniform(400, 1200)
        voc = random.uniform(100, 500)
        temp = random.uniform(20, 25)
        hum = random.uniform(40, 60)

        data = SensorData(pm25=pm25, co2=co2, voc=voc, temperature=temp, humidity=hum)
        self._aggregator.add_reading("simulated_source", data)


class AirQualityMetricSensor(AirQualityBaseSensor):
    """Sensor for numeric metrics."""

    def update(self) -> None:
        """Fetch new state data for the sensor."""
        self._simulate_update()
        status = self._aggregator.get_aggregated_status()

        if self._metric_key == "pm25":
            self._state = status.average_pm25
        elif self._metric_key == "co2":
            self._state = status.average_co2
        elif self._metric_key == "voc":
            self._state = status.average_voc
        elif self._metric_key == "temperature":
            self._state = status.average_temperature
        elif self._metric_key == "humidity":
            self._state = status.average_humidity


class AirQualityHealthSensor(AirQualityBaseSensor):
    """Sensor for overall health status."""

    def update(self) -> None:
        """Fetch new state data."""
        self._simulate_update()
        status = self._aggregator.get_aggregated_status()
        self._state = status.health_level.value
