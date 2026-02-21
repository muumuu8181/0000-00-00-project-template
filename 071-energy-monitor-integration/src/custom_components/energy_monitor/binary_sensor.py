"""Binary sensor platform for Energy Monitor."""

from __future__ import annotations

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import CONF_ANOMALY_THRESHOLD, DOMAIN
from .coordinator import EnergyMonitorCoordinator


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up the binary sensor platform."""
    coordinator: EnergyMonitorCoordinator = hass.data[DOMAIN][entry.entry_id]
    threshold = entry.data[CONF_ANOMALY_THRESHOLD]

    async_add_entities(
        [
            EnergyAnomalySensor(coordinator, threshold),
        ]
    )


class EnergyAnomalySensor(
    CoordinatorEntity[EnergyMonitorCoordinator], BinarySensorEntity
):
    """Representation of an Energy Monitor Anomaly Sensor."""

    def __init__(
        self,
        coordinator: EnergyMonitorCoordinator,
        threshold: int,
    ) -> None:
        """Initialize the binary sensor."""
        super().__init__(coordinator)
        self._threshold = threshold
        self._attr_name = "Energy Monitor Anomaly"
        self._attr_device_class = BinarySensorDeviceClass.PROBLEM
        self._attr_unique_id = f"{DOMAIN}_anomaly"

    @property
    def is_on(self) -> bool | None:
        """Return true if the binary sensor is on."""
        if self.coordinator.data is None:
            return None
        return self.coordinator.data.power > self._threshold  # type: ignore[no-any-return]
