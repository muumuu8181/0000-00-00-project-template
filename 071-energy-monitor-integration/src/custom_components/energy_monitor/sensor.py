"""Sensors for Energy Monitor."""

from __future__ import annotations

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import UnitOfEnergy, UnitOfPower
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import CONF_COST_PER_KWH, DOMAIN
from .coordinator import EnergyMonitorDataUpdateCoordinator


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up the Energy Monitor sensors."""
    coordinator: EnergyMonitorDataUpdateCoordinator = hass.data[DOMAIN][entry.entry_id]
    cost_per_kwh = entry.data[CONF_COST_PER_KWH]

    async_add_entities(
        [
            EnergyMonitorPowerSensor(coordinator),
            EnergyMonitorEnergySensor(coordinator),
            EnergyMonitorCostSensor(coordinator, cost_per_kwh),
            EnergyMonitorStatusSensor(coordinator),
        ]
    )


class EnergyMonitorPowerSensor(CoordinatorEntity, SensorEntity):
    """Sensor for real-time power usage."""

    def __init__(self, coordinator: EnergyMonitorDataUpdateCoordinator) -> None:
        """Initialize."""
        super().__init__(coordinator)
        self._attr_name = "Home Power Usage"
        self._attr_unique_id = f"{coordinator.client._host}_power"
        self._attr_device_class = SensorDeviceClass.POWER
        self._attr_native_unit_of_measurement = UnitOfPower.WATT
        self._attr_state_class = SensorStateClass.MEASUREMENT

    @property
    def native_value(self) -> float | None:
        """Return the state of the sensor."""
        if self.coordinator.data:
            return self.coordinator.data.get("power")
        return None


class EnergyMonitorEnergySensor(CoordinatorEntity, SensorEntity):
    """Sensor for total energy consumption."""

    def __init__(self, coordinator: EnergyMonitorDataUpdateCoordinator) -> None:
        """Initialize."""
        super().__init__(coordinator)
        self._attr_name = "Home Energy Consumption"
        self._attr_unique_id = f"{coordinator.client._host}_energy"
        self._attr_device_class = SensorDeviceClass.ENERGY
        self._attr_native_unit_of_measurement = UnitOfEnergy.KILO_WATT_HOUR
        self._attr_state_class = SensorStateClass.TOTAL_INCREASING

    @property
    def native_value(self) -> float | None:
        """Return the state of the sensor."""
        if self.coordinator.data:
            return self.coordinator.data.get("energy")
        return None


class EnergyMonitorCostSensor(CoordinatorEntity, SensorEntity):
    """Sensor for estimated cost."""

    def __init__(
        self, coordinator: EnergyMonitorDataUpdateCoordinator, cost_per_kwh: float
    ) -> None:
        """Initialize."""
        super().__init__(coordinator)
        self.cost_per_kwh = cost_per_kwh
        self._attr_name = "Home Energy Cost"
        self._attr_unique_id = f"{coordinator.client._host}_cost"
        self._attr_device_class = SensorDeviceClass.MONETARY
        self._attr_native_unit_of_measurement = "USD"  # Or EUR, etc.
        self._attr_state_class = SensorStateClass.TOTAL

    @property
    def native_value(self) -> float | None:
        """Return the state of the sensor."""
        if self.coordinator.data:
            energy = self.coordinator.data.get("energy", 0)
            return round(energy * self.cost_per_kwh, 2)
        return None


class EnergyMonitorStatusSensor(CoordinatorEntity, SensorEntity):
    """Sensor for anomaly detection."""

    def __init__(self, coordinator: EnergyMonitorDataUpdateCoordinator) -> None:
        """Initialize."""
        super().__init__(coordinator)
        self._attr_name = "Energy Status"
        self._attr_unique_id = f"{coordinator.client._host}_status"
        self._attr_icon = "mdi:alert-circle-check-outline"

    @property
    def native_value(self) -> str | None:
        """Return the state of the sensor."""
        if self.coordinator.data:
            power = self.coordinator.data.get("power", 0)
            # Simple anomaly detection: > 2500W is High
            if power > 2500:
                return "High Usage"
            return "Normal"
        return None
