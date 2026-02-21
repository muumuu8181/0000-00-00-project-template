import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime
from typing import Generator, List, Optional

from dotenv import load_dotenv

from .models import Priority, Status, Task

load_dotenv()

DEFAULT_DB_PATH = "kanban.db"


def get_db_path() -> str:
    db_url = os.getenv("DATABASE_URL", f"sqlite:///{DEFAULT_DB_PATH}")
    if db_url.startswith("sqlite:///"):
        return db_url.replace("sqlite:///", "")
    return db_url


class DatabaseManager:
    def __init__(self, db_path: Optional[str] = None):
        self.db_path = db_path or get_db_path()

    @contextmanager
    def get_connection(self) -> Generator[sqlite3.Connection, None, None]:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
        finally:
            conn.close()

    def init_db(self) -> None:
        with self.get_connection() as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS tasks (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    description TEXT,
                    status TEXT NOT NULL,
                    priority TEXT NOT NULL,
                    due_date TEXT,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """)
            conn.commit()

    def add_task(self, task: Task) -> None:
        with self.get_connection() as conn:
            conn.execute(
                """
                INSERT INTO tasks
                (id, title, description, status, priority, due_date,
                 created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    task.id,
                    task.title,
                    task.description,
                    task.status.value,
                    task.priority.value,
                    task.due_date.isoformat() if task.due_date else None,
                    task.created_at.isoformat(),
                    task.updated_at.isoformat(),
                ),
            )
            conn.commit()

    def get_all_tasks(self) -> List[Task]:
        with self.get_connection() as conn:
            cursor = conn.execute("SELECT * FROM tasks")
            rows = cursor.fetchall()
            return [self._row_to_task(row) for row in rows]

    def get_task(self, task_id: str) -> Optional[Task]:
        with self.get_connection() as conn:
            cursor = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
            row = cursor.fetchone()
            if row:
                return self._row_to_task(row)
            return None

    def update_task(self, task: Task) -> None:
        task.updated_at = datetime.now()
        with self.get_connection() as conn:
            conn.execute(
                """
                UPDATE tasks
                SET title = ?, description = ?, status = ?,
                    priority = ?, due_date = ?, updated_at = ?
                WHERE id = ?
                """,
                (
                    task.title,
                    task.description,
                    task.status.value,
                    task.priority.value,
                    task.due_date.isoformat() if task.due_date else None,
                    task.updated_at.isoformat(),
                    task.id,
                ),
            )
            conn.commit()

    def delete_task(self, task_id: str) -> None:
        with self.get_connection() as conn:
            conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
            conn.commit()

    def _row_to_task(self, row: sqlite3.Row) -> Task:
        return Task(
            id=row["id"],
            title=row["title"],
            description=row["description"],
            status=Status(row["status"]),
            priority=Priority(row["priority"]),
            due_date=(
                datetime.fromisoformat(row["due_date"]) if row["due_date"] else None
            ),
            created_at=datetime.fromisoformat(row["created_at"]),
            updated_at=datetime.fromisoformat(row["updated_at"]),
        )
