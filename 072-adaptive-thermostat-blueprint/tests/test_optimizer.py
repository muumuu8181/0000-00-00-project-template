from src.optimizer import ThermostatOptimizer


def test_heating_occupied_low_price():
    optimizer = ThermostatOptimizer(base_setpoint=22.0)
    result = optimizer.calculate_heating_setpoint(
        current_outdoor_temp=15.0, is_occupied=True, current_price=20.0
    )
    assert result["final_setpoint"] == 22.0
    assert "Occupied: No change" in result["adjustments"]
    assert "Price OK: No change" in result["adjustments"]


def test_heating_unoccupied():
    optimizer = ThermostatOptimizer(base_setpoint=22.0, eco_offset=2.0)
    result = optimizer.calculate_heating_setpoint(
        current_outdoor_temp=15.0, is_occupied=False, current_price=20.0
    )
    assert result["final_setpoint"] == 20.0  # 22 - 2
    assert "Unoccupied: -2.0°C" in result["adjustments"]


def test_heating_high_price():
    optimizer = ThermostatOptimizer(
        base_setpoint=22.0, price_threshold=30.0, price_penalty=1.0
    )
    result = optimizer.calculate_heating_setpoint(
        current_outdoor_temp=15.0, is_occupied=True, current_price=35.0
    )
    assert result["final_setpoint"] == 21.0  # 22 - 1
    assert "High Price (35.0 > 30.0): -1.0°C" in result["adjustments"]


def test_heating_cold_outdoor():
    optimizer = ThermostatOptimizer(base_setpoint=22.0)
    result = optimizer.calculate_heating_setpoint(
        current_outdoor_temp=5.0, is_occupied=True, current_price=20.0
    )
    assert result["final_setpoint"] == 23.0  # 22 + 1 (boost)
    assert "Cold Outdoor (5.0°C < 10°C): +1.0°C" in result["adjustments"]


def test_heating_all_adjustments():
    optimizer = ThermostatOptimizer(
        base_setpoint=22.0, eco_offset=2.0, price_threshold=30.0, price_penalty=1.0
    )
    result = optimizer.calculate_heating_setpoint(
        current_outdoor_temp=5.0, is_occupied=False, current_price=35.0
    )
    # 22 - 2 (unoccupied) - 1 (price) + 1 (cold) = 20.0
    assert result["final_setpoint"] == 20.0


def test_cooling_occupied_high_price():
    optimizer = ThermostatOptimizer(
        base_setpoint=24.0, price_threshold=30.0, price_penalty=1.0
    )
    result = optimizer.calculate_cooling_setpoint(
        current_outdoor_temp=28.0, is_occupied=True, current_price=35.0
    )
    # Cooling: High price -> Increase setpoint (save energy)
    assert result["final_setpoint"] == 25.0  # 24 + 1
