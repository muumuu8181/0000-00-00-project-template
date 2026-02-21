"""Test sensor platform."""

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


async def test_sensors(hass: HomeAssistant) -> None:
    """Test sensors."""
    with patch(
        "custom_components.energy_monitor.api.EnergyMonitorAPI.get_data",
        new_callable=AsyncMock,
    ) as mock_get_data:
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

        power = hass.states.get("sensor.energy_monitor_current_power")
        assert power
        assert power.state == "2300.0"
        assert power.attributes["unit_of_measurement"] == "W"

        energy = hass.states.get("sensor.energy_monitor_total_energy")
        assert energy
        assert energy.state == "100.0"
        assert energy.attributes["unit_of_measurement"] == "kWh"

        cost = hass.states.get("sensor.energy_monitor_estimated_cost")
        assert cost
        assert cost.state == "15.0"
        assert cost.attributes["unit_of_measurement"] == "USD"
