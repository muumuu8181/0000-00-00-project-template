"""Sensor platform for Energy Monitor."""

from __future__ import annotations

from typing import Callable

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

from .api import EnergyData
from .const import CONF_COST_PER_KWH, DOMAIN
from .coordinator import EnergyMonitorCoordinator


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up the sensor platform."""
    coordinator: EnergyMonitorCoordinator = hass.data[DOMAIN][entry.entry_id]
    cost_per_kwh = entry.data[CONF_COST_PER_KWH]

    async_add_entities(
        [
            EnergyMonitorSensor(
                coordinator,
                "Current Power",
                "power",
                SensorDeviceClass.POWER,
                UnitOfPower.WATT,
                SensorStateClass.MEASUREMENT,
                lambda data: data.power,
            ),
            EnergyMonitorSensor(
                coordinator,
                "Total Energy",
                "energy",
                SensorDeviceClass.ENERGY,
                UnitOfEnergy.KILO_WATT_HOUR,
                SensorStateClass.TOTAL_INCREASING,
                lambda data: data.total_energy,
            ),
            EnergyMonitorSensor(
                coordinator,
                "Estimated Cost",
                "cost",
                SensorDeviceClass.MONETARY,
                "USD",
                SensorStateClass.TOTAL,
                lambda data: round(data.total_energy * cost_per_kwh, 2),
            ),
        ]
    )


class EnergyMonitorSensor(CoordinatorEntity[EnergyMonitorCoordinator], SensorEntity):
    """Representation of an Energy Monitor Sensor."""

    def __init__(
        self,
        coordinator: EnergyMonitorCoordinator,
        name: str,
        key: str,
        device_class: SensorDeviceClass,
        unit_of_measurement: str,
        state_class: SensorStateClass,
        value_fn: Callable[[EnergyData], float],
    ) -> None:
        """Initialize the sensor."""
        super().__init__(coordinator)
        self._name = name
        self._key = key
        self._attr_device_class = device_class
        self._attr_native_unit_of_measurement = unit_of_measurement
        self._attr_state_class = state_class
        self._value_fn = value_fn
        self._attr_unique_id = f"{DOMAIN}_{key}"

    @property
    def name(self) -> str:
        """Return the name of the sensor."""
        return f"Energy Monitor {self._name}"

    @property
    def native_value(self) -> float | None:
        """Return the state of the sensor."""
        if self.coordinator.data is None:
            return None
        return self._value_fn(self.coordinator.data)
