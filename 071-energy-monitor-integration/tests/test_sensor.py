"""Test sensors."""

from unittest.mock import patch

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.energy_monitor.const import CONF_COST_PER_KWH, CONF_HOST, DOMAIN


async def test_sensors(hass: HomeAssistant) -> None:
    """Test sensor states."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={CONF_HOST: "simulate", CONF_COST_PER_KWH: 0.20},
    )
    entry.add_to_hass(hass)

    with patch(
        "custom_components.energy_monitor.EnergyMonitorApiClient.async_get_data",
        return_value={
            "power": 3000,
            "energy": 100,
            "voltage": 120,
            "current": 25,
        },
    ):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    # Check Power Sensor
    state = hass.states.get("sensor.home_power_usage")
    assert state
    assert float(state.state) == 3000

    # Check Energy Sensor
    state = hass.states.get("sensor.home_energy_consumption")
    assert state
    assert float(state.state) == 100

    # Check Cost Sensor (100 kWh * 0.20 = 20.0)
    state = hass.states.get("sensor.home_energy_cost")
    assert state
    assert float(state.state) == 20.0

    # Check Status Sensor (3000W > 2500W -> High Usage)
    state = hass.states.get("sensor.energy_status")
    assert state
    assert state.state == "High Usage"


async def test_sensor_boundary(hass: HomeAssistant) -> None:
    """Test sensor boundary values."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={CONF_HOST: "simulate", CONF_COST_PER_KWH: 0.20},
    )
    entry.add_to_hass(hass)

    # Test 2500W (Boundary - Normal)
    with patch(
        "custom_components.energy_monitor.EnergyMonitorApiClient.async_get_data",
        return_value={"power": 2500, "energy": 100},
    ):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    state = hass.states.get("sensor.energy_status")
    assert state.state == "Normal"

    # Test 2501W (Boundary - High Usage)
    coordinator = hass.data[DOMAIN][entry.entry_id]
    with patch(
        "custom_components.energy_monitor.EnergyMonitorApiClient.async_get_data",
        return_value={"power": 2501, "energy": 100},
    ):
        await coordinator.async_refresh()
        await hass.async_block_till_done()

    state = hass.states.get("sensor.energy_status")
    assert state.state == "High Usage"
