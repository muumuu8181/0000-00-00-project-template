import sqlite3
import json
import logging
from typing import List, Any

from src.models import Example

logger = logging.getLogger(__name__)


class Database:
    def __init__(self, db_path: str = "examples.db"):
        self.db_path = db_path
        self._init_db()

    def _get_connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self):
        query = """
        CREATE TABLE IF NOT EXISTS examples (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            input_text TEXT NOT NULL,
            output_text TEXT NOT NULL,
            tags TEXT DEFAULT '[]',
            score REAL DEFAULT 0.0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            embedding TEXT
        )
        """
        with self._get_connection() as conn:
            conn.execute(query)
            conn.commit()

    def add_example(self, example: Example) -> int:
        query = """
        INSERT INTO examples (input_text, output_text, tags, score, created_at, embedding)
        VALUES (?, ?, ?, ?, ?, ?)
        """
        tags_json = json.dumps(example.tags)
        embedding_json = json.dumps(example.embedding) if example.embedding else None

        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                query,
                (
                    example.input_text,
                    example.output_text,
                    tags_json,
                    example.score,
                    example.created_at.isoformat(),
                    embedding_json,
                ),
            )
            conn.commit()
            return cursor.lastrowid  # type: ignore

    def get_all_examples(self) -> List[Example]:
        query = "SELECT * FROM examples"
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(query)
            rows = cursor.fetchall()
            return [self._row_to_example(row) for row in rows]

    def get_examples_by_tag(self, tag: str) -> List[Example]:
        # SQLite doesn't have great JSON support in all versions, so we filter in python for MVP reliability
        # or use LIKE if we format tags predictable.
        # But iterating all is safer for MVP scale.
        all_examples = self.get_all_examples()
        return [ex for ex in all_examples if tag in ex.tags]

    def update_score(self, example_id: int, new_score: float):
        query = "UPDATE examples SET score = ? WHERE id = ?"
        with self._get_connection() as conn:
            conn.execute(query, (new_score, example_id))
            conn.commit()

    def delete_example(self, example_id: int):
        query = "DELETE FROM examples WHERE id = ?"
        with self._get_connection() as conn:
            conn.execute(query, (example_id,))
            conn.commit()

    def _row_to_example(self, row: Any) -> Example:
        return Example(
            id=row["id"],
            input_text=row["input_text"],
            output_text=row["output_text"],
            tags=json.loads(row["tags"]),
            score=row["score"],
            created_at=row[
                "created_at"
            ],  # SQLite returns string or datetime depending on adapter, pydantic handles it
            embedding=json.loads(row["embedding"]) if row["embedding"] else None,
        )
