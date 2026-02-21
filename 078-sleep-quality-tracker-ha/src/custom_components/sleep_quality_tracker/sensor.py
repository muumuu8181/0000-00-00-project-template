"""Sensor platform for Sleep Quality Tracker."""

from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import PERCENTAGE
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import SleepDataUpdateCoordinator


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up the sensor platform."""
    coordinator: SleepDataUpdateCoordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([SleepQualitySensor(coordinator)])


class SleepQualitySensor(CoordinatorEntity[SleepDataUpdateCoordinator], SensorEntity):
    """Representation of a Sleep Quality Sensor."""

    _attr_name = "Sleep Quality Score"
    _attr_unique_id = "sleep_quality_score"
    _attr_native_unit_of_measurement = PERCENTAGE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_icon = "mdi:bed"

    def __init__(self, coordinator: SleepDataUpdateCoordinator) -> None:
        """Initialize the sensor."""
        super().__init__(coordinator)
        self._attr_unique_id = f"{coordinator.api._api_key}_score"

    @property
    def native_value(self) -> int | None:
        """Return the state of the sensor."""
        if not self.coordinator.data:
            return None
        return self.coordinator.data.get("score")

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return the state attributes."""
        if not self.coordinator.data:
            return {}
        return {
            "deep_sleep_minutes": self.coordinator.data.get("deep_sleep_minutes"),
            "rem_sleep_minutes": self.coordinator.data.get("rem_sleep_minutes"),
        }
