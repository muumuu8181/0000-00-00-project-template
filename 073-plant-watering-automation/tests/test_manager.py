from datetime import datetime
import pytest
from src.models import SensorData, WeatherData, PlantStatus
from src.config import settings


@pytest.fixture
def mock_settings(mocker):
    # Patch attributes of the settings object
    mocker.patch.object(settings, "MOISTURE_THRESHOLD", 30.0)
    mocker.patch.object(settings, "WATER_DURATION", 1)  # Shorten duration for test
    mocker.patch.object(settings, "SENSOR_ENTITY_ID", "sensor.plant_soil_moisture")
    mocker.patch.object(settings, "PUMP_ENTITY_ID", "switch.plant_water_pump")
    mocker.patch.object(settings, "LATITUDE", 35.0)
    mocker.patch.object(settings, "LONGITUDE", 139.0)
    # Also patch sleep to avoid waiting
    mocker.patch("time.sleep")


def test_check_and_water_dry_clear(manager, mock_ha_client, mock_weather_client, mock_settings):
    """Test Case 1: Soil dry + No rain -> Water"""
    # Mock Sensor: Moisture 20% (Threshold 30%)
    mock_ha_client.get_sensor_state.return_value = SensorData(
        entity_id="sensor.plant_soil_moisture",
        state="20.0",
        attributes={},
        last_updated=datetime.now(),
    )

    # Mock Weather: No Rain
    mock_weather_client.get_forecast.return_value = WeatherData(
        will_rain=False,
        precipitation_probability=10.0,
        description="Clear",
    )

    # Mock Pump Switch Success
    mock_ha_client.call_service.return_value = True

    status = manager.check_and_water()

    # Assertions
    assert status.needs_water is True
    assert status.message == "Watering started."
    assert status.current_moisture == 20.0
    assert status.is_raining is False

    # Verify HA called to turn on pump
    mock_ha_client.call_service.assert_any_call(
        "switch", "turn_on", {"entity_id": "switch.plant_water_pump"}
    )
    # Verify HA called to turn off pump (after duration)
    assert mock_ha_client.call_service.call_count == 2
    mock_ha_client.call_service.assert_any_call(
        "switch", "turn_off", {"entity_id": "switch.plant_water_pump"}
    )

    # Verify DB logged event
    last_event = manager.db.get_last_watering()
    assert last_event is not None
    assert last_event.success is True
    assert last_event.moisture_before == 20.0


def test_check_and_water_wet(manager, mock_ha_client, mock_weather_client, mock_settings):
    """Test Case 2: Soil wet -> No water"""
    # Mock Sensor: Moisture 40% (Threshold 30%)
    mock_ha_client.get_sensor_state.return_value = SensorData(
        entity_id="sensor.plant_soil_moisture",
        state="40.0",
        attributes={},
        last_updated=datetime.now(),
    )

    # Mock Weather: No Rain
    mock_weather_client.get_forecast.return_value = WeatherData(
        will_rain=False,
        precipitation_probability=0.0,
        description="Clear",
    )

    status = manager.check_and_water()

    assert status.needs_water is False
    assert status.message == "Moisture acceptable."

    # Pump should NOT be called
    mock_ha_client.call_service.assert_not_called()


def test_check_and_water_dry_rain(manager, mock_ha_client, mock_weather_client, mock_settings):
    """Test Case 3: Soil dry + Rain forecast -> No water"""
    # Mock Sensor: Moisture 20%
    mock_ha_client.get_sensor_state.return_value = SensorData(
        entity_id="sensor.plant_soil_moisture",
        state="20.0",
        attributes={},
        last_updated=datetime.now(),
    )

    # Mock Weather: Rain
    mock_weather_client.get_forecast.return_value = WeatherData(
        will_rain=True,
        precipitation_probability=80.0,
        description="Rain expected",
    )

    status = manager.check_and_water()

    assert status.needs_water is False
    assert status.is_raining is True
    assert status.message == "Skipping watering due to rain."

    # Pump should NOT be called
    mock_ha_client.call_service.assert_not_called()


def test_check_and_water_api_error(manager, mock_ha_client, mock_weather_client, mock_settings):
    """Test Case 4: API Error -> Handle gracefully"""
    # Mock Sensor Error
    mock_ha_client.get_sensor_state.side_effect = Exception("API Down")

    status = manager.check_and_water()

    assert status.current_moisture == -1.0
    assert "Error reading sensor" in status.message

    # Pump should NOT be called
    mock_ha_client.call_service.assert_not_called()
