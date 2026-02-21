import os
from collections.abc import AsyncGenerator

import pytest_asyncio

from src.database import Database
from src.manager import SnippetManager


@pytest_asyncio.fixture
async def db() -> AsyncGenerator[Database, None]:
    db_file = "test_pytest.db"
    if os.path.exists(db_file):
        os.remove(db_file)

    database = Database(db_file)
    await database.initialize()
    yield database

    if os.path.exists(db_file):
        os.remove(db_file)


@pytest_asyncio.fixture
async def manager(db: Database) -> SnippetManager:
    return SnippetManager(db)
