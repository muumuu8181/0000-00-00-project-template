import pytest
from fastapi.testclient import TestClient
from src.models import PlantStatus
from datetime import datetime
import src.main

# Mock periodic_check to avoid network calls during startup
async def mock_periodic_check():
    pass

@pytest.fixture
def client(mocker):
    # Patch the periodic_check function in src.main module
    mocker.patch("src.main.periodic_check", side_effect=mock_periodic_check)
    # Also patch manager.check_and_water to avoid calls if manual trigger
    mocker.patch("src.main.manager.check_and_water")

    with TestClient(src.main.app) as c:
        yield c

def test_read_main(client, mocker):
    # Mock the global latest_status in src.main
    status = PlantStatus(
        current_moisture=25.0,
        is_raining=False,
        last_watered=datetime(2023, 1, 1, 12, 0, 0),
        needs_water=False,
        message="Test Message"
    )
    mocker.patch.object(src.main, "latest_status", status)

    # Mock db_manager.get_history
    mocker.patch("src.main.db_manager.get_history", return_value=[])

    response = client.get("/")
    assert response.status_code == 200
    assert "Plant Watering Dashboard" in response.text
    assert "Current Status" in response.text
    assert "25.0%" in response.text
    assert "Test Message" in response.text
