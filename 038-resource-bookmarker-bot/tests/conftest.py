import pytest
import os
import sys

# Add project root to path so we can import src as a package
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.db import Database


@pytest.fixture
def db():
    """Fixture for in-memory database."""
    # Use in-memory DB for tests
    database = Database(":memory:")
    yield database
    database.close()
