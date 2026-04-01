import json
import os
import sqlite3
from datetime import datetime
from typing import Any, List, Optional

from src.models import Alert, Severity

DB_PATH = os.getenv("DATABASE_URL", "sqlite:///db.sqlite3").replace("sqlite:///", "")


def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            source TEXT NOT NULL,
            alert_type TEXT NOT NULL,
            severity TEXT NOT NULL,
            message TEXT NOT NULL,
            metadata TEXT
        )
    """)
    conn.commit()
    conn.close()


class AlertRepository:
    def __init__(self, db_path: str = DB_PATH):
        self.db_path = db_path

    def _get_conn(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def add_alert(self, alert: Alert) -> Alert:
        conn = self._get_conn()
        cursor = conn.cursor()

        metadata_json = json.dumps(alert.metadata)

        cursor.execute(
            """
            INSERT INTO alerts
            (timestamp, source, alert_type, severity, message, metadata)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                alert.timestamp.isoformat(),
                alert.source,
                alert.alert_type,
                alert.severity.value,
                alert.message,
                metadata_json,
            ),
        )
        alert.id = cursor.lastrowid
        conn.commit()
        conn.close()
        return alert

    def get_alerts(self, limit: int = 100, offset: int = 0) -> List[Alert]:
        conn = self._get_conn()
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT * FROM alerts ORDER BY timestamp DESC LIMIT ? OFFSET ?
            """,
            (limit, offset),
        )
        rows = cursor.fetchall()
        conn.close()

        alerts = []
        for row in rows:
            alerts.append(self._row_to_alert(row))
        return alerts

    def get_latest_alert(self, source: str, alert_type: str) -> Optional[Alert]:
        conn = self._get_conn()
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT * FROM alerts
            WHERE source = ? AND alert_type = ?
            ORDER BY timestamp DESC LIMIT 1
            """,
            (source, alert_type),
        )
        row = cursor.fetchone()
        conn.close()

        if row:
            return self._row_to_alert(row)
        return None

    def _row_to_alert(self, row: Any) -> Alert:
        return Alert(
            id=row["id"],
            timestamp=datetime.fromisoformat(row["timestamp"]),
            source=row["source"],
            alert_type=row["alert_type"],
            severity=Severity(row["severity"]),
            message=row["message"],
            metadata=json.loads(row["metadata"]) if row["metadata"] else {},
        )
