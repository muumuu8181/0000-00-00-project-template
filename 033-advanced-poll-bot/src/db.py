import json
import logging
from typing import Any, Dict, List, Optional

import aiosqlite

logger = logging.getLogger(__name__)


class Database:
    def __init__(self, db_path: str = "polls.db"):
        self.db_path = db_path

    async def init_db(self) -> None:
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute("""
                CREATE TABLE IF NOT EXISTS polls (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    channel_id INTEGER NOT NULL,
                    message_id INTEGER NOT NULL,
                    creator_id INTEGER NOT NULL,
                    question TEXT NOT NULL,
                    poll_type TEXT NOT NULL,
                    options TEXT NOT NULL,
                    end_time REAL,
                    is_active INTEGER DEFAULT 1,
                    is_anonymous INTEGER DEFAULT 0
                )
                """)
            await db.execute("""
                CREATE TABLE IF NOT EXISTS votes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    poll_id INTEGER NOT NULL,
                    user_id INTEGER NOT NULL,
                    choices TEXT NOT NULL,
                    FOREIGN KEY (poll_id) REFERENCES polls (id),
                    UNIQUE(poll_id, user_id)
                )
                """)
            await db.commit()

    async def create_poll(
        self,
        channel_id: int,
        message_id: int,
        creator_id: int,
        question: str,
        options: List[str],
        poll_type: str,
        end_time: Optional[float] = None,
        is_anonymous: bool = False,
    ) -> int:
        async with aiosqlite.connect(self.db_path) as db:
            cursor = await db.execute(
                """
                INSERT INTO polls (
                    channel_id, message_id, creator_id, question,
                    options, poll_type, end_time, is_active, is_anonymous
                ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
                """,
                (
                    channel_id,
                    message_id,
                    creator_id,
                    question,
                    json.dumps(options),
                    poll_type,
                    end_time,
                    int(is_anonymous),
                ),
            )
            await db.commit()
            if cursor.lastrowid is None:
                raise Exception("Failed to retrieve lastrowid")
            return cursor.lastrowid

    async def update_poll_message_id(self, poll_id: int, message_id: int) -> None:
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute(
                "UPDATE polls SET message_id = ? WHERE id = ?",
                (message_id, poll_id),
            )
            await db.commit()

    async def get_poll(self, poll_id: int) -> Optional[Dict[str, Any]]:
        async with aiosqlite.connect(self.db_path) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute(
                "SELECT * FROM polls WHERE id = ?", (poll_id,)
            ) as cursor:
                row = await cursor.fetchone()
                if row:
                    data = dict(row)
                    data["options"] = json.loads(data["options"])
                    data["is_active"] = bool(data["is_active"])
                    data["is_anonymous"] = bool(data["is_anonymous"])
                    return data
                return None

    async def get_poll_by_message_id(self, message_id: int) -> Optional[Dict[str, Any]]:
        async with aiosqlite.connect(self.db_path) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute(
                "SELECT * FROM polls WHERE message_id = ?", (message_id,)
            ) as cursor:
                row = await cursor.fetchone()
                if row:
                    data = dict(row)
                    data["options"] = json.loads(data["options"])
                    data["is_active"] = bool(data["is_active"])
                    data["is_anonymous"] = bool(data["is_anonymous"])
                    return data
                return None

    async def add_vote(self, poll_id: int, user_id: int, choices: List[int]) -> bool:
        """
        Records a vote. choices is a list of indices pointing to options.
        Returns True if vote was added/updated, False if poll is closed.
        """
        async with aiosqlite.connect(self.db_path) as db:
            # Check if poll is active
            async with db.execute(
                "SELECT is_active FROM polls WHERE id = ?", (poll_id,)
            ) as cursor:
                row = await cursor.fetchone()
                if not row or not row[0]:
                    return False

            await db.execute(
                """
                INSERT INTO votes (poll_id, user_id, choices)
                VALUES (?, ?, ?)
                ON CONFLICT(poll_id, user_id) DO UPDATE SET choices = excluded.choices
                """,
                (poll_id, user_id, json.dumps(choices)),
            )
            await db.commit()
            return True

    async def get_votes(self, poll_id: int) -> List[Dict[str, Any]]:
        async with aiosqlite.connect(self.db_path) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute(
                "SELECT * FROM votes WHERE poll_id = ?", (poll_id,)
            ) as cursor:
                rows = await cursor.fetchall()
                results = []
                for row in rows:
                    data = dict(row)
                    data["choices"] = json.loads(data["choices"])
                    results.append(data)
                return results

    async def close_poll(self, poll_id: int) -> bool:
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute("UPDATE polls SET is_active = 0 WHERE id = ?", (poll_id,))
            await db.commit()
            return True

    async def get_active_polls(self) -> List[Dict[str, Any]]:
        async with aiosqlite.connect(self.db_path) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute("SELECT * FROM polls WHERE is_active = 1") as cursor:
                rows = await cursor.fetchall()
                results = []
                for row in rows:
                    data = dict(row)
                    data["options"] = json.loads(data["options"])
                    data["is_active"] = bool(data["is_active"])
                    data["is_anonymous"] = bool(data["is_anonymous"])
                    results.append(data)
                return results
