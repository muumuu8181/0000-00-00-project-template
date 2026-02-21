from typing import Any

import aiosqlite
import pytest

from src.db import DatabaseManager

# Type alias for row - aiosqlite/sqlite3 row is tricky to type strictly without stub
# We'll use Any for rows or cast to list


@pytest.fixture
async def db_manager(tmp_path: Any) -> DatabaseManager:
    # Use a file-based DB in a temp directory so it persists across connections
    db_file = tmp_path / "test_moods.db"
    manager = DatabaseManager(str(db_file))
    await manager.init_db()
    return manager


@pytest.mark.asyncio
async def test_init_db(db_manager: DatabaseManager) -> None:
    # Check if tables exist
    async with aiosqlite.connect(db_manager.db_path) as db:
        cursor = await db.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='moods'"
        )
        assert await cursor.fetchone() is not None
        cursor = await db.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='config'"
        )
        assert await cursor.fetchone() is not None
        # Check column
        cursor = await db.execute("PRAGMA table_info(moods)")
        columns = await cursor.fetchall()
        col_names = [c[1] for c in columns]
        assert "guild_id" in col_names


@pytest.mark.asyncio
async def test_add_mood(db_manager: DatabaseManager) -> None:
    guild_id = 1
    user_hash = "test_hash_123"
    score = 4
    comment = "Good day"

    await db_manager.add_mood(guild_id, user_hash, score, comment)

    async with aiosqlite.connect(db_manager.db_path) as db:
        cursor = await db.execute(
            "SELECT score, comment FROM moods WHERE user_hash=?", (user_hash,)
        )
        row = await cursor.fetchone()
        assert row is not None
        assert row[0] == score
        assert row[1] == comment


@pytest.mark.asyncio
async def test_add_mood_update(db_manager: DatabaseManager) -> None:
    guild_id = 1
    user_hash = "test_hash_123"

    # First entry
    await db_manager.add_mood(guild_id, user_hash, 3, "Okay")

    # Second entry (should update)
    await db_manager.add_mood(guild_id, user_hash, 5, "Great")

    async with aiosqlite.connect(db_manager.db_path) as db:
        cursor = await db.execute(
            "SELECT score, comment FROM moods WHERE user_hash=?", (user_hash,)
        )
        rows = await cursor.fetchall()
        assert len(list(rows)) == 1
        # rows[0] is not indexable on Iterable unless cast to list.
        # But aiosqlite fetchall returns list-like usually. Mypy sees Iterable[Row].
        row_list = list(rows)
        assert row_list[0][0] == 5
        assert row_list[0][1] == "Great"


@pytest.mark.asyncio
async def test_get_config_update(db_manager: DatabaseManager) -> None:
    guild_id = 12345

    # Initial state
    config = await db_manager.get_config(guild_id)
    assert config["report_channel_id"] is None

    # Update channel
    await db_manager.update_config(guild_id, report_channel_id=987)
    config = await db_manager.get_config(guild_id)
    assert config["report_channel_id"] == 987
    assert config["admin_role_id"] is None

    # Update role
    await db_manager.update_config(guild_id, admin_role_id=654)
    config = await db_manager.get_config(guild_id)
    assert config["report_channel_id"] == 987
    assert config["admin_role_id"] == 654


@pytest.mark.asyncio
async def test_get_weekly_stats(db_manager: DatabaseManager) -> None:
    guild_id = 1
    # Let's insert raw data to simulate past days
    async with aiosqlite.connect(db_manager.db_path) as db:
        # Today
        await db.execute(
            """INSERT INTO moods (guild_id, user_hash, score, timestamp)
               VALUES (?, 'u1', 5, date('now'))""",
            (guild_id,),
        )
        # Yesterday
        await db.execute(
            """INSERT INTO moods (guild_id, user_hash, score, timestamp)
               VALUES (?, 'u2', 3, date('now', '-1 day'))""",
            (guild_id,),
        )
        # 8 days ago (should not appear)
        await db.execute(
            """INSERT INTO moods (guild_id, user_hash, score, timestamp)
               VALUES (?, 'u3', 1, date('now', '-8 days'))""",
            (guild_id,),
        )

        # Another guild (should not appear)
        await db.execute(
            """INSERT INTO moods (guild_id, user_hash, score, timestamp)
               VALUES (2, 'u4', 1, date('now'))"""
        )

        await db.commit()

    stats = await db_manager.get_weekly_stats(guild_id)
    # Should have 2 entries (today and yesterday)
    assert len(stats) == 2

    scores = [s[1] for s in stats]  # avg_score
    assert 5.0 in scores
    assert 3.0 in scores
