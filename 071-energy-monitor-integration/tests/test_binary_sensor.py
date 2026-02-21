"""Test binary sensor platform."""

from unittest.mock import AsyncMock, patch

from homeassistant.const import CONF_HOST
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.energy_monitor.api import EnergyData
from custom_components.energy_monitor.const import (
    CONF_ANOMALY_THRESHOLD,
    CONF_COST_PER_KWH,
    DOMAIN,
)


async def test_anomaly_sensor(hass: HomeAssistant) -> None:
    """Test anomaly sensor."""
    with patch(
        "custom_components.energy_monitor.api.EnergyMonitorAPI.get_data",
        new_callable=AsyncMock,
    ) as mock_get_data:
        # Case 1: Below threshold
        mock_get_data.return_value = EnergyData(
            voltage=230.0,
            current=10.0,
            power=2300.0,
            total_energy=100.0,
        )

        entry = MockConfigEntry(
            domain=DOMAIN,
            data={
                CONF_HOST: "192.168.1.100",
                CONF_COST_PER_KWH: 0.15,
                CONF_ANOMALY_THRESHOLD: 3000,
            },
        )
        entry.add_to_hass(hass)

        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

        anomaly = hass.states.get("binary_sensor.energy_monitor_anomaly")
        assert anomaly
        assert anomaly.state == "off"

        # Case 2: Above threshold
        mock_get_data.return_value = EnergyData(
            voltage=230.0,
            current=20.0,
            power=4600.0,
            total_energy=101.0,
        )

        coordinator = hass.data[DOMAIN][entry.entry_id]
        await coordinator.async_refresh()
        await hass.async_block_till_done()

        anomaly = hass.states.get("binary_sensor.energy_monitor_anomaly")
        assert anomaly.state == "on"

        await hass.config_entries.async_unload(entry.entry_id)
        await hass.async_block_till_done()
        await hass.async_stop()
