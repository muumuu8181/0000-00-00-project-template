import pytest
import requests
from unittest.mock import Mock, patch
from src.weather_service import WeatherService, WeatherServiceError


@pytest.fixture
def weather_service():
    return WeatherService(api_key="test_key")


def test_get_current_weather_success(weather_service):
    mock_response = Mock()
    mock_response.json.return_value = {"main": {"temp": 20.0}}
    mock_response.raise_for_status.return_value = None

    with patch("requests.get", return_value=mock_response) as mock_get:
        result = weather_service.get_current_weather(35.0, 139.0)

        assert result == {"main": {"temp": 20.0}}
        mock_get.assert_called_once()
        args, kwargs = mock_get.call_args
        assert kwargs["params"]["lat"] == 35.0
        assert kwargs["params"]["lon"] == 139.0
        assert kwargs["params"]["appid"] == "test_key"


def test_get_current_weather_failure(weather_service):
    with patch("requests.get", side_effect=requests.RequestException("Network error")):
        with pytest.raises(WeatherServiceError):
            weather_service.get_current_weather(35.0, 139.0)


def test_get_forecast_success(weather_service):
    mock_response = Mock()
    mock_response.json.return_value = {"list": []}
    mock_response.raise_for_status.return_value = None

    with patch("requests.get", return_value=mock_response):
        result = weather_service.get_forecast(35.0, 139.0)
        assert result == {"list": []}
