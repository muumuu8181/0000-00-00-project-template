import json
import sqlite3
from datetime import datetime

from .models import EvaluationResult

DB_PATH = "evaluations.db"


class EvaluationDB:
    def __init__(self, db_path: str = DB_PATH):
        self.db_path = db_path
        self._init_db()

    def _get_conn(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        conn = self._get_conn()
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS evaluations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp DATETIME NOT NULL,
                input_text TEXT NOT NULL,
                response_text TEXT NOT NULL,
                model_name TEXT,
                overall_score REAL,
                full_json TEXT NOT NULL
            )
        """)
        conn.commit()
        conn.close()

    def add_evaluation(self, result: EvaluationResult) -> int:
        conn = self._get_conn()
        cursor = conn.cursor()

        # Ensure timestamp is set
        if not result.timestamp:
            result.timestamp = datetime.now()

        full_json = result.model_dump_json()

        cursor.execute(
            """
            INSERT INTO evaluations (timestamp, input_text, response_text, model_name, overall_score, full_json)
            VALUES (?, ?, ?, ?, ?, ?)
        """,
            (
                result.timestamp.isoformat(),
                result.request.input_text,
                result.request.response_text,
                result.request.model_name,
                result.overall_score,
                full_json,
            ),
        )

        eval_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return eval_id if eval_id else -1

    def get_evaluations(self, limit: int = 100, offset: int = 0) -> list[EvaluationResult]:
        conn = self._get_conn()
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT id, full_json FROM evaluations
            ORDER BY timestamp DESC
            LIMIT ? OFFSET ?
        """,
            (limit, offset),
        )

        rows = cursor.fetchall()
        results = []
        for row in rows:
            try:
                data = json.loads(row["full_json"])
                # Pydantic validation handles parsing
                result = EvaluationResult.model_validate(data)
                # Ensure ID matches DB
                result.id = row["id"]
                results.append(result)
            except Exception as e:
                # Fallback or log error in real app
                print(f"Error parsing row: {e}")
                continue

        conn.close()
        return results

    def get_evaluation(self, eval_id: int) -> EvaluationResult | None:
        conn = self._get_conn()
        cursor = conn.cursor()

        cursor.execute("SELECT id, full_json FROM evaluations WHERE id = ?", (eval_id,))
        row = cursor.fetchone()

        conn.close()

        if row:
            try:
                data = json.loads(row["full_json"])
                result = EvaluationResult.model_validate(data)
                result.id = row["id"]
                return result
            except Exception:
                return None
        return None


# Singleton instance for simple usage
db = EvaluationDB()
