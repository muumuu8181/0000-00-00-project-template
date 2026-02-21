import pytest
import os
import sys
import tempfile

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.db import Database


@pytest.fixture
async def db():
    # Use a temporary file for DB
    with tempfile.NamedTemporaryFile(delete=False) as tmp:
        db_path = tmp.name

    database = Database(db_path)
    await database.init()
    yield database

    # Cleanup
    if os.path.exists(db_path):
        os.remove(db_path)
