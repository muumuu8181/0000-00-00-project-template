import json
from datetime import datetime
from typing import List, Optional

import polars as pl

from .models import LogEntry


class LogProcessor:
    """Process and filter logs using Polars."""

    def __init__(self, entries: List[LogEntry]):
        self.entries = entries
        if not entries:
            self.df = pl.DataFrame(
                {
                    "timestamp": [],
                    "source": [],
                    "level": [],
                    "message": [],
                    "trace_id": [],
                    "metadata": [],
                },
                schema={
                    "timestamp": pl.Datetime,
                    "source": pl.Utf8,
                    "level": pl.Utf8,
                    "message": pl.Utf8,
                    "trace_id": pl.Utf8,
                    "metadata": pl.Utf8, # Storing as JSON string for simplicity
                },
            )
        else:
            # Convert metadata dict to string to avoid schema issues in Polars
            data = []
            for e in entries:
                d = e.to_dict()
                d["metadata"] = json.dumps(d["metadata"], default=str)
                data.append(d)

            self.df = pl.DataFrame(data)
            self.df = self.df.with_columns(
                pl.col("timestamp").cast(pl.Datetime)
            )

    def filter_logs(
        self,
        level: Optional[str] = None,
        source: Optional[str] = None,
        start_time: Optional[datetime] = None,
        end_time: Optional[datetime] = None,
        trace_id: Optional[str] = None,
    ) -> "LogProcessor":
        """Apply filters to the logs."""
        df = self.df

        if level:
            df = df.filter(pl.col("level") == level.upper())

        if source:
            df = df.filter(pl.col("source").str.contains(source))

        if start_time:
            df = df.filter(pl.col("timestamp") >= start_time)

        if end_time:
            df = df.filter(pl.col("timestamp") <= end_time)

        if trace_id:
            df = df.filter(pl.col("trace_id") == trace_id)

        # Return a new instance with filtered data
        # We need to convert back to entries or just update internal DF?
        # Let's update internal DF state for chaining, or return new object.
        # Chaining is cleaner.
        new_processor = LogProcessor([])
        new_processor.df = df
        return new_processor

    def get_grouped_by_trace_id(self) -> pl.DataFrame:
        """Return logs grouped by trace_id (excluding nulls)."""
        return (
            self.df.filter(pl.col("trace_id").is_not_null())
            .sort("timestamp")
        )

    def to_list(self) -> List[LogEntry]:
        """Convert back to list of LogEntry objects."""
        if self.df.height == 0:
            return []

        dicts = self.df.to_dicts()
        entries = []
        for d in dicts:
            entries.append(
                LogEntry(
                    timestamp=d["timestamp"],
                    source=d["source"],
                    level=d["level"],
                    message=d["message"],
                    trace_id=d["trace_id"],
                    metadata=json.loads(d["metadata"]) if d["metadata"] else {},
                )
            )
        return entries

    @property
    def count(self) -> int:
        return self.df.height
