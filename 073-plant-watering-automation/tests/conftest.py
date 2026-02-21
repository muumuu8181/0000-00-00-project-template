import pytest
from src.database import DatabaseManager
from src.clients import HomeAssistantClient, WeatherClient
from src.manager import WateringManager


@pytest.fixture
def db_manager(tmp_path):
    db_file = tmp_path / "test.db"
    manager = DatabaseManager(f"sqlite:///{db_file}")
    manager.init_db()
    return manager


@pytest.fixture
def mock_ha_client(mocker):
    return mocker.Mock(spec=HomeAssistantClient)


@pytest.fixture
def mock_weather_client(mocker):
    return mocker.Mock(spec=WeatherClient)


@pytest.fixture
def manager(db_manager, mock_ha_client, mock_weather_client):
    return WateringManager(db_manager, mock_ha_client, mock_weather_client)
