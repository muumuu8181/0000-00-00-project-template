import datetime
import sqlite3
from collections.abc import Iterable
from dataclasses import dataclass
from typing import Any, cast

import aiosqlite

DB_NAME = "snippets.db"


@dataclass
class Snippet:
    id: int
    code: str
    language: str
    title: str
    author_id: int
    created_at: datetime.datetime
    rating_sum: int
    rating_count: int
    parent_id: int | None = None


class Database:
    def __init__(self, db_name: str = DB_NAME) -> None:
        self.db_name = db_name

    async def initialize(self) -> None:
        async with aiosqlite.connect(
            self.db_name, detect_types=sqlite3.PARSE_DECLTYPES | sqlite3.PARSE_COLNAMES
        ) as db:
            await db.execute("""
                CREATE TABLE IF NOT EXISTS snippets (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    code TEXT NOT NULL,
                    language TEXT NOT NULL,
                    title TEXT NOT NULL,
                    author_id INTEGER NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    rating_sum INTEGER DEFAULT 0,
                    rating_count INTEGER DEFAULT 0,
                    parent_id INTEGER,
                    FOREIGN KEY (parent_id) REFERENCES snippets (id)
                )
            """)
            await db.execute("""
                CREATE TABLE IF NOT EXISTS tags (
                    snippet_id INTEGER,
                    tag TEXT NOT NULL,
                    FOREIGN KEY (snippet_id) REFERENCES snippets (id) ON DELETE CASCADE
                )
            """)
            await db.execute("CREATE INDEX IF NOT EXISTS idx_tags_tag ON tags(tag)")
            await db.execute(
                "CREATE INDEX IF NOT EXISTS idx_snippets_author ON snippets(author_id)"
            )
            await db.commit()

    async def execute(self, query: str, parameters: Iterable[Any] = ()) -> int:
        async with aiosqlite.connect(
            self.db_name, detect_types=sqlite3.PARSE_DECLTYPES | sqlite3.PARSE_COLNAMES
        ) as db:
            cursor = await db.execute(query, parameters)
            await db.commit()
            return cursor.lastrowid if cursor.lastrowid else 0

    async def fetch_one(self, query: str, parameters: Iterable[Any] = ()) -> Any | None:
        async with aiosqlite.connect(
            self.db_name, detect_types=sqlite3.PARSE_DECLTYPES | sqlite3.PARSE_COLNAMES
        ) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute(query, parameters) as cursor:
                result = await cursor.fetchone()
                return result

    async def fetch_all(self, query: str, parameters: Iterable[Any] = ()) -> list[Any]:
        async with aiosqlite.connect(
            self.db_name, detect_types=sqlite3.PARSE_DECLTYPES | sqlite3.PARSE_COLNAMES
        ) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute(query, parameters) as cursor:
                result = await cursor.fetchall()
                # Cast the result to List[Any] to satisfy mypy
                return cast(list[Any], result)
