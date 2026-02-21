import asyncio
import os
from typing import AsyncGenerator, Generator

import pytest

from src.db import init_db

# Set env var for test DB
os.environ["DATABASE_FILE"] = ":memory:"


@pytest.fixture(scope="session")
def event_loop() -> Generator[asyncio.AbstractEventLoop, None, None]:
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture
async def db() -> AsyncGenerator[None, None]:
    # In-memory DB for tests
    import tempfile

    # Create temp file
    fd, path = tempfile.mkstemp()
    os.close(fd)

    # Mock config
    import src.config

    src.config.Config.DATABASE_FILE = path

    # Init DB
    await init_db()

    yield

    # Cleanup
    if os.path.exists(path):
        os.remove(path)
