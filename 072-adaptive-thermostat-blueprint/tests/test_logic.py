from src.thermostat_logic import (
    calculate_thermostat_setting,
    OccupancyStatus,
    ElectricityPriceTier,
    ThermostatMode,
)


def test_away_mode(base_inputs):
    inputs = base_inputs.copy()
    inputs["occupancy"] = OccupancyStatus.AWAY
    result = calculate_thermostat_setting(**inputs)
    assert result["mode"] == ThermostatMode.HEAT
    assert result["temperature"] == 15.0  # Eco heat


def test_high_price_heat(base_inputs):
    inputs = base_inputs.copy()
    inputs["price_tier"] = ElectricityPriceTier.HIGH
    inputs["season_mode"] = ThermostatMode.HEAT
    result = calculate_thermostat_setting(**inputs)
    # Base 21 - 2 = 19
    assert result["temperature"] == 19.0


def test_high_price_cool(base_inputs):
    inputs = base_inputs.copy()
    inputs["price_tier"] = ElectricityPriceTier.HIGH
    inputs["season_mode"] = ThermostatMode.COOL
    result = calculate_thermostat_setting(**inputs)
    # Base 24 + 2 = 26
    assert result["temperature"] == 26.0


def test_extreme_cold_heat(base_inputs):
    inputs = base_inputs.copy()
    inputs["outdoor_temp"] = -5.0
    inputs["season_mode"] = ThermostatMode.HEAT
    result = calculate_thermostat_setting(**inputs)
    # Base 21 + 0.5 = 21.5
    assert result["temperature"] == 21.5


def test_extreme_hot_cool(base_inputs):
    inputs = base_inputs.copy()
    inputs["outdoor_temp"] = 35.0
    inputs["season_mode"] = ThermostatMode.COOL
    result = calculate_thermostat_setting(**inputs)
    # Base 24 - 0.5 = 23.5
    assert result["temperature"] == 23.5


def test_off_mode(base_inputs):
    inputs = base_inputs.copy()
    inputs["season_mode"] = ThermostatMode.OFF
    result = calculate_thermostat_setting(**inputs)
    assert result["mode"] == ThermostatMode.OFF
    assert result["temperature"] == 0.0


def test_low_price_heat(base_inputs):
    inputs = base_inputs.copy()
    inputs["price_tier"] = ElectricityPriceTier.LOW
    inputs["season_mode"] = ThermostatMode.HEAT
    result = calculate_thermostat_setting(**inputs)
    # Base 21 + 1 = 22
    assert result["temperature"] == 22.0
