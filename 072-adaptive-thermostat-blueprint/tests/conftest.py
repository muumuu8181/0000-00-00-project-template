import pytest
from src.optimizer import ThermostatOptimizer
from src.weather_service import WeatherService


@pytest.fixture
def optimizer():
    return ThermostatOptimizer(
        base_setpoint=22.0, eco_offset=2.0, price_threshold=30.0, price_penalty=1.0
    )


@pytest.fixture
def weather_service():
    return WeatherService(api_key="test_key")
