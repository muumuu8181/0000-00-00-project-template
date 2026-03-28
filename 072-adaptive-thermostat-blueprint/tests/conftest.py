import pytest
from src.thermostat_logic import OccupancyStatus, ElectricityPriceTier, ThermostatMode


@pytest.fixture
def base_inputs():
    return {
        "outdoor_temp": 20.0,
        "occupancy": OccupancyStatus.HOME,
        "price_tier": ElectricityPriceTier.NORMAL,
        "season_mode": ThermostatMode.HEAT,
    }
