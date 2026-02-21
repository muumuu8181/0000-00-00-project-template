import pytest
from unittest.mock import AsyncMock, MagicMock
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.bot import register
import src.bot as bot_module


@pytest.fixture
def mock_ctx():
    ctx = AsyncMock()
    ctx.author.id = 123
    ctx.author.mention = "@user"
    member = MagicMock()
    member.display_name = "TestUser"
    ctx.guild.get_member.return_value = member
    ctx.guild.fetch_member.return_value = member
    return ctx


@pytest.mark.asyncio
async def test_register_command(mock_ctx, db):
    bot_module.db = db

    await register(mock_ctx, timezone="UTC")

    mock_ctx.send.assert_called_with("Registered timezone for @user: UTC")

    tz = await db.get_timezone(123)
    assert tz == "UTC"


@pytest.mark.asyncio
async def test_register_invalid(mock_ctx):
    await register(mock_ctx, timezone="Invalid/Zone")
    mock_ctx.send.assert_called_with("Invalid timezone: Invalid/Zone")
