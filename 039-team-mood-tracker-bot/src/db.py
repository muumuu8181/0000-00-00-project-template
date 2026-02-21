import logging
from typing import Dict, List, Optional, Tuple

import aiosqlite

logger = logging.getLogger(__name__)


class DatabaseManager:
    def __init__(self, db_path: str = "moods.db") -> None:
        self.db_path = db_path

    async def init_db(self) -> None:
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                """
                CREATE TABLE IF NOT EXISTS moods (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    guild_id INTEGER NOT NULL DEFAULT 0,
                    user_hash TEXT NOT NULL,
                    score INTEGER NOT NULL,
                    comment TEXT,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            # Index for faster querying by date and user
            await db.execute(
                "CREATE INDEX IF NOT EXISTS idx_moods_timestamp ON moods(timestamp)"
            )
            await db.execute(
                "CREATE INDEX IF NOT EXISTS idx_moods_user_hash ON moods(user_hash)"
            )
            await db.execute(
                "CREATE INDEX IF NOT EXISTS idx_moods_guild_id ON moods(guild_id)"
            )

            await db.execute(
                """
                CREATE TABLE IF NOT EXISTS config (
                    guild_id INTEGER PRIMARY KEY,
                    report_channel_id INTEGER,
                    admin_role_id INTEGER
                )
                """
            )
            await db.commit()

    async def add_mood(
        self, guild_id: int, user_hash: str, score: int, comment: Optional[str]
    ) -> None:
        async with aiosqlite.connect(self.db_path) as db:
            # Check if user has already voted today
            cursor = await db.execute(
                "SELECT 1 FROM moods WHERE user_hash = ? AND guild_id = ?",
                (user_hash, guild_id),
            )
            exists = await cursor.fetchone()

            if exists:
                # Update existing entry
                await db.execute(
                    """
                    UPDATE moods
                    SET score = ?, comment = ?, timestamp = CURRENT_TIMESTAMP
                    WHERE user_hash = ? AND guild_id = ?
                    """,
                    (score, comment, user_hash, guild_id),
                )
            else:
                # Insert new entry
                await db.execute(
                    """
                    INSERT INTO moods (guild_id, user_hash, score, comment)
                    VALUES (?, ?, ?, ?)
                    """,
                    (guild_id, user_hash, score, comment),
                )
            await db.commit()

    async def get_weekly_stats(self, guild_id: int) -> List[Tuple[str, float, int]]:
        """
        Returns list of (date_str, average_score, count)
        for the last 7 days for a specific guild.
        """
        async with aiosqlite.connect(self.db_path) as db:
            # SQLite 'date(timestamp)' returns YYYY-MM-DD
            cursor = await db.execute(
                """
                SELECT
                    date(timestamp) as day,
                    AVG(score) as avg_score,
                    COUNT(*) as count
                FROM moods
                WHERE guild_id = ? AND timestamp >= date('now', '-6 days')
                GROUP BY day
                ORDER BY day ASC
                """,
                (guild_id,),
            )
            rows = await cursor.fetchall()
            return rows  # type: ignore

    async def get_recent_average(self, guild_id: int, days: int = 3) -> float:
        """
        Returns average score for the last N days for a specific guild.
        Returns 0.0 if no data.
        """
        async with aiosqlite.connect(self.db_path) as db:
            cursor = await db.execute(
                """
                SELECT AVG(score)
                FROM moods
                WHERE guild_id = ? AND timestamp >= date('now', ?)
                """,
                (guild_id, f"-{days} days"),
            )
            row = await cursor.fetchone()
            if row and row[0] is not None:
                return float(row[0])
            return 0.0

    async def update_config(
        self,
        guild_id: int,
        report_channel_id: Optional[int] = None,
        admin_role_id: Optional[int] = None,
    ) -> None:
        async with aiosqlite.connect(self.db_path) as db:
            # Upsert config
            cursor = await db.execute(
                """SELECT report_channel_id, admin_role_id
                   FROM config WHERE guild_id = ?""",
                (guild_id,),
            )
            row = await cursor.fetchone()

            current_channel = row[0] if row else None
            current_role = row[1] if row else None

            new_channel = (
                report_channel_id if report_channel_id is not None else current_channel
            )
            new_role = admin_role_id if admin_role_id is not None else current_role

            if row:
                await db.execute(
                    """
                    UPDATE config
                    SET report_channel_id = ?, admin_role_id = ?
                    WHERE guild_id = ?
                    """,
                    (new_channel, new_role, guild_id),
                )
            else:
                await db.execute(
                    """
                    INSERT INTO config (guild_id, report_channel_id, admin_role_id)
                    VALUES (?, ?, ?)
                    """,
                    (guild_id, new_channel, new_role),
                )
            await db.commit()

    async def get_config(self, guild_id: int) -> Dict[str, Optional[int]]:
        async with aiosqlite.connect(self.db_path) as db:
            cursor = await db.execute(
                """SELECT report_channel_id, admin_role_id
                   FROM config WHERE guild_id = ?""",
                (guild_id,),
            )
            row = await cursor.fetchone()
            if row:
                return {"report_channel_id": row[0], "admin_role_id": row[1]}
            return {"report_channel_id": None, "admin_role_id": None}
