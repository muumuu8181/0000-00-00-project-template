import pytest
from unittest.mock import patch, MagicMock
from src.weather_service import get_weather_forecast, WeatherServiceError
from src.main import main
import os
import sys
import requests


def test_weather_service_success():
    with patch("requests.get") as mock_get:
        mock_resp = MagicMock()
        mock_resp.json.return_value = {"main": {"temp": 15.5}}
        mock_resp.raise_for_status.return_value = None
        mock_get.return_value = mock_resp

        temp = get_weather_forecast("key", 10, 10)
        assert temp == 15.5


def test_weather_service_failure():
    with patch("requests.get") as mock_get:
        mock_get.side_effect = requests.RequestException("Connection Error")

        with pytest.raises(WeatherServiceError):
            get_weather_forecast("key", 10, 10)


def test_main_success(capsys):
    with patch("src.main.load_dotenv"):
        with patch.dict(
            os.environ,
            {
                "OPENWEATHERMAP_API_KEY": "test_key",
                "LATITUDE": "35.0",
                "LONGITUDE": "139.0",
                "ELECTRICITY_PRICE_TIER": "normal",
                "OCCUPANCY_STATUS": "home",
            },
        ):
            with patch("src.main.get_weather_forecast") as mock_weather:
                mock_weather.return_value = 20.0

                with patch.object(sys, "argv", ["main.py"]):
                    main()

                captured = capsys.readouterr()
                assert "Outdoor Temperature: 20.0°C" in captured.out
                assert "Recommended Setting: Mode=heat, Temp=21.0°C" in captured.out


def test_main_missing_env(capsys):
    with patch("src.main.load_dotenv"):
        with patch.dict(os.environ, {}, clear=True):
            with patch.object(sys, "argv", ["main.py"]):
                with pytest.raises(SystemExit):
                    main()
            captured = capsys.readouterr()
            assert "OPENWEATHERMAP_API_KEY not set" in captured.err


def test_main_weather_error(capsys):
    with patch("src.main.load_dotenv"):
        with patch.dict(
            os.environ,
            {
                "OPENWEATHERMAP_API_KEY": "test_key",
                "LATITUDE": "35.0",
                "LONGITUDE": "139.0",
            },
        ):
            with patch("src.main.get_weather_forecast") as mock_weather:
                mock_weather.side_effect = WeatherServiceError("API Limit")

                with patch.object(sys, "argv", ["main.py"]):
                    with pytest.raises(SystemExit):
                        main()
                captured = capsys.readouterr()
                assert "Error fetching weather: API Limit" in captured.err


def test_main_cli_args(capsys):
    with patch("src.main.load_dotenv"):
        with patch.dict(
            os.environ,
            {
                "OPENWEATHERMAP_API_KEY": "test_key",
                "LATITUDE": "35.0",
                "LONGITUDE": "139.0",
                "ELECTRICITY_PRICE_TIER": "normal",  # Env says normal
                "OCCUPANCY_STATUS": "home",
            },
        ):
            with patch("src.main.get_weather_forecast") as mock_weather:
                mock_weather.return_value = 20.0

                # Override with CLI args: price=high
                with patch.object(sys, "argv", ["main.py", "--price", "high"]):
                    main()

                captured = capsys.readouterr()
                # Expect high price logic: 21 - 2 = 19.0
                assert "Recommended Setting: Mode=heat, Temp=19.0°C" in captured.out


def test_set_thermostat(capsys):
    with patch("src.main.load_dotenv"):
        with patch.dict(
            os.environ,
            {
                "OPENWEATHERMAP_API_KEY": "test_key",
                "LATITUDE": "35.0",
                "LONGITUDE": "139.0",
                "HA_URL": "http://ha:8123",
                "HA_TOKEN": "token",
            },
        ):
            with patch("src.main.get_weather_forecast") as mock_weather:
                mock_weather.return_value = 20.0

                with patch("requests.post") as mock_post:
                    mock_resp = MagicMock()
                    mock_resp.raise_for_status.return_value = None
                    mock_post.return_value = mock_resp

                    with patch.object(
                        sys, "argv", ["main.py", "--thermostat", "climate.test"]
                    ):
                        main()

                    mock_post.assert_called_once()
                    assert mock_post.call_args[1]["json"]["entity_id"] == "climate.test"
                    assert mock_post.call_args[1]["json"]["temperature"] == 21.0

                    captured = capsys.readouterr()
                    assert "Successfully set climate.test" in captured.out


def test_override_outdoor_temp(capsys):
    with patch("src.main.load_dotenv"):
        with patch.dict(
            os.environ,
            {
                "OPENWEATHERMAP_API_KEY": "test_key",
                "LATITUDE": "35.0",
                "LONGITUDE": "139.0",
            },
        ):
            with patch("src.main.get_weather_forecast") as mock_weather:
                # Should NOT be called

                with patch.object(sys, "argv", ["main.py", "--outdoor-temp", "10.0"]):
                    main()

                mock_weather.assert_not_called()
                captured = capsys.readouterr()
                assert "Using provided Outdoor Temperature: 10.0°C" in captured.out
