import pytest_asyncio
from src.database import Database

@pytest_asyncio.fixture(scope="function")
async def db_fixture(tmp_path):
    db_path = tmp_path / "test_db.sqlite"

    db = Database(str(db_path))
    await db.init_db()

    yield db
    # No cleanup needed as tmp_path is cleaned by pytest
