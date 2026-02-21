import pytest
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))


@pytest.mark.asyncio
async def test_set_get_timezone(db):
    await db.set_timezone(123, "UTC")
    tz = await db.get_timezone(123)
    assert tz == "UTC"


@pytest.mark.asyncio
async def test_get_all_timezones(db):
    await db.set_timezone(1, "UTC")
    await db.set_timezone(2, "US/Pacific")

    all_tz = await db.get_all_timezones()
    assert len(all_tz) == 2
    assert all_tz[1] == "UTC"
    assert all_tz[2] == "US/Pacific"


@pytest.mark.asyncio
async def test_update_timezone(db):
    await db.set_timezone(1, "UTC")
    await db.set_timezone(1, "US/Pacific")

    tz = await db.get_timezone(1)
    assert tz == "US/Pacific"
