import re
from collections import Counter, defaultdict
from datetime import datetime
from typing import Dict, List, Optional

from .models import LogEntry


class LogAnalyzer:
    """
    Analyzer for a collection of LogEntry objects.
    """

    def __init__(self, entries: List[LogEntry]):
        self.entries = entries

    def filter_by_level(self, level: str) -> "LogAnalyzer":
        """
        Filters logs by log level (case-insensitive).
        """
        filtered = [
            e for e in self.entries if e.level and e.level.lower() == level.lower()
        ]
        return LogAnalyzer(filtered)

    def filter_by_time_range(
        self, start: Optional[datetime] = None, end: Optional[datetime] = None
    ) -> "LogAnalyzer":
        """
        Filters logs by timestamp range.
        """
        filtered = []
        for e in self.entries:
            if not e.timestamp:
                continue
            if start and e.timestamp < start:
                continue
            if end and e.timestamp > end:
                continue
            filtered.append(e)
        return LogAnalyzer(filtered)

    def filter_by_pattern(self, field: str, pattern: str) -> "LogAnalyzer":
        """
        Filters logs where the specified field matches the regex pattern.
        The field can be a main attribute or a key in 'extra'.
        """
        regex = re.compile(pattern)
        filtered = []
        for e in self.entries:
            val = getattr(e, field, None)
            if val is None:
                val = e.extra.get(field)

            if val is not None and regex.search(str(val)):
                filtered.append(e)
        return LogAnalyzer(filtered)

    def count_by_level(self) -> Dict[str, int]:
        """
        Returns a count of logs per level.
        """
        return dict(Counter(e.level for e in self.entries if e.level))

    def count_by_field(self, field: str) -> Dict[str, int]:
        """
        Returns a count of logs grouped by a specific field value.
        Checks main attributes first, then 'extra'.
        """
        values = []
        for e in self.entries:
            val = getattr(e, field, None)
            if val is None:
                val = e.extra.get(field)
            if val is not None:
                values.append(str(val))
        return dict(Counter(values))

    def count_over_time(self, interval: str = "1h") -> Dict[str, int]:
        """
        Aggregates log counts over time intervals.
        Supported intervals: '1m' (minute), '1h' (hour), '1d' (day).
        """
        counts: Dict[str, int] = defaultdict(int)

        for e in self.entries:
            if not e.timestamp:
                continue

            ts = e.timestamp
            if interval == "1m":
                key = ts.strftime("%Y-%m-%d %H:%M")
            elif interval == "1h":
                key = ts.strftime("%Y-%m-%d %H:00")
            elif interval == "1d":
                key = ts.strftime("%Y-%m-%d")
            else:
                raise ValueError(f"Unsupported interval: {interval}")

            counts[key] += 1

        return dict(sorted(counts.items()))

    def get_entries(self) -> List[LogEntry]:
        """Returns the current list of LogEntry objects."""
        return self.entries
