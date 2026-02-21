import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from src.database import get_db
from src.models import Base
from src.main import app
from unittest.mock import patch

TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

@pytest_asyncio.fixture
async def db_engine():
    engine = create_async_engine(TEST_DATABASE_URL, echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    await engine.dispose()

@pytest_asyncio.fixture
async def db_session(db_engine):
    async_session = async_sessionmaker(db_engine, expire_on_commit=False, class_=AsyncSession)
    async with async_session() as session:
        yield session

@pytest_asyncio.fixture
async def client(db_engine):
    # Create a new sessionmaker bound to test engine
    test_session_maker = async_sessionmaker(db_engine, expire_on_commit=False, class_=AsyncSession)

    # Patch src.database.AsyncSessionLocal so that get_db() (and background tasks) use the test DB
    with patch("src.database.AsyncSessionLocal", test_session_maker):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as c:
            yield c
