import contextlib
import logging
from datetime import datetime
from typing import AsyncIterator, List, Optional, cast

import aiosqlite

from src.config import Config

logger = logging.getLogger(__name__)


@contextlib.asynccontextmanager
async def get_db_connection() -> AsyncIterator[aiosqlite.Connection]:
    """Creates and yields a database connection context."""
    async with aiosqlite.connect(Config.DATABASE_FILE) as db:
        db.row_factory = aiosqlite.Row
        yield db


async def init_db() -> None:
    """Initializes the database with required tables."""
    async with get_db_connection() as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                discord_id INTEGER UNIQUE NOT NULL,
                username TEXT NOT NULL,
                active BOOLEAN DEFAULT 1
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS standups (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                date TEXT NOT NULL,
                q1 TEXT,
                q2 TEXT,
                q3 TEXT,
                created_at TEXT,
                FOREIGN KEY(user_id) REFERENCES users(discord_id)
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS config (
                key TEXT PRIMARY KEY,
                value TEXT
            )
        """)
        await db.commit()
    logger.info("Database initialized.")


async def add_user(discord_id: int, username: str) -> None:
    """Adds a user to the database or activates them if they exist."""
    async with get_db_connection() as db:
        await db.execute(
            """
            INSERT INTO users (discord_id, username, active)
            VALUES (?, ?, 1)
            ON CONFLICT(discord_id) DO UPDATE SET active = 1, username = ?
        """,
            (discord_id, username, username),
        )
        await db.commit()


async def remove_user(discord_id: int) -> None:
    """Deactivates a user in the database."""
    async with get_db_connection() as db:
        await db.execute(
            "UPDATE users SET active = 0 WHERE discord_id = ?", (discord_id,)
        )
        await db.commit()


async def get_active_users() -> List[aiosqlite.Row]:
    """Retrieves all active users."""
    async with get_db_connection() as db:
        async with db.execute(
            "SELECT discord_id, username FROM users WHERE active = 1"
        ) as cursor:
            rows = await cursor.fetchall()
            return cast(List[aiosqlite.Row], rows)


async def save_standup(user_id: int, q1: str, q2: str, q3: str) -> None:
    """Saves a daily standup entry."""
    today = datetime.now().strftime("%Y-%m-%d")
    now = datetime.now().isoformat()
    async with get_db_connection() as db:
        # Check if entry exists for today
        async with db.execute(
            "SELECT id FROM standups WHERE user_id = ? AND date = ?", (user_id, today)
        ) as cursor:
            existing = await cursor.fetchone()

            if existing:
                await db.execute(
                    """
                    UPDATE standups SET q1 = ?, q2 = ?, q3 = ?, created_at = ?
                    WHERE id = ?
                """,
                    (q1, q2, q3, now, existing["id"]),
                )
            else:
                await db.execute(
                    """
                    INSERT INTO standups (user_id, date, q1, q2, q3, created_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                """,
                    (user_id, today, q1, q2, q3, now),
                )
        await db.commit()


async def get_todays_standups() -> List[aiosqlite.Row]:
    """Retrieves all standups for the current date."""
    today = datetime.now().strftime("%Y-%m-%d")
    async with get_db_connection() as db:
        query = """
            SELECT s.q1, s.q2, s.q3, u.username, u.discord_id
            FROM standups s
            JOIN users u ON s.user_id = u.discord_id
            WHERE s.date = ?
        """
        async with db.execute(query, (today,)) as cursor:
            rows = await cursor.fetchall()
            return cast(List[aiosqlite.Row], rows)


async def set_config_value(key: str, value: str) -> None:
    """Sets a configuration value."""
    async with get_db_connection() as db:
        await db.execute(
            """
            INSERT INTO config (key, value) VALUES (?, ?)
            ON CONFLICT(key) DO UPDATE SET value = ?
        """,
            (key, value, value),
        )
        await db.commit()


async def get_config_value(key: str) -> Optional[str]:
    """Retrieves a configuration value."""
    async with get_db_connection() as db:
        async with db.execute(
            "SELECT value FROM config WHERE key = ?", (key,)
        ) as cursor:
            row = await cursor.fetchone()
            return str(row["value"]) if row else None
