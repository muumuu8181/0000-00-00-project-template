import pytest
import os
from unittest.mock import AsyncMock, patch
from src.database import Database
from src.manager import PlantManager


@pytest.fixture
def mock_ha_client():
    client = AsyncMock()
    # Default behavior: successful service calls
    client.call_service.return_value = True
    return client


@pytest.fixture
async def test_db(tmp_path):
    # Use temporary file database for tests to allow shared connection logic
    # (since aiosqlite/sqlite3 :memory: is unique per connection)
    db_file = tmp_path / "test_plant_data.db"
    db = Database(str(db_file))
    await db.init_db()
    return db


@pytest.fixture
async def manager(test_db, mock_ha_client):
    # Set env vars for testing (optional, can just set attributes)
    with patch.dict(
        os.environ,
        {
            "MOISTURE_THRESHOLD": "30",
            "RAIN_PROBABILITY_THRESHOLD": "50",
            "WATERING_DURATION_SECONDS": "1",
        },
    ):
        mgr = PlantManager()
        # Inject dependencies
        mgr.db = test_db
        mgr.ha_client = mock_ha_client
        # Ensure lock is created in the current loop if needed,
        # but fixture is async so loop is running.
        # Actually mgr.__init__ creates lock. It should be fine.

        yield mgr
