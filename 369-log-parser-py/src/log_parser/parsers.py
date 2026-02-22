import json
import re
from abc import ABC, abstractmethod
from datetime import datetime
from typing import Optional, Pattern

from .models import LogEntry


class LogParserError(Exception):
    """Base exception for log parsing errors."""

    pass


class LogParser(ABC):
    """Abstract base class for log parsers."""

    @abstractmethod
    def parse_line(self, line: str) -> LogEntry:
        """
        Parses a single log line into a LogEntry.

        Args:
            line: The raw log line string.

        Returns:
            A LogEntry object.

        Raises:
            LogParserError: If parsing fails.
        """
        pass


class JsonLogParser(LogParser):
    """Parser for JSON formatted logs."""

    def __init__(
        self,
        timestamp_key: str = "timestamp",
        level_key: str = "level",
        message_key: str = "message",
        timestamp_format: Optional[str] = None,
    ) -> None:
        self.timestamp_key = timestamp_key
        self.level_key = level_key
        self.message_key = message_key
        self.timestamp_format = timestamp_format

    def parse_line(self, line: str) -> LogEntry:
        if not line.strip():
            raise LogParserError("Empty line")

        try:
            data = json.loads(line)
        except json.JSONDecodeError as e:
            raise LogParserError(f"Invalid JSON: {e}") from e

        if not isinstance(data, dict):
            raise LogParserError("JSON root must be an object")

        timestamp = None
        ts_val = data.get(self.timestamp_key)
        if ts_val:
            try:
                if self.timestamp_format:
                    timestamp = datetime.strptime(str(ts_val), self.timestamp_format)
                else:
                    # ISO 8601 parsing
                    # Replace Z with +00:00 just in case, though fromisoformat supports it in newer python
                    timestamp = datetime.fromisoformat(
                        str(ts_val).replace("Z", "+00:00")
                    )
            except (ValueError, TypeError):
                # We fail softly on timestamp parsing if not critical, but strict per requirement implies handled errors.
                # Let's keep it None if unparseable, but maybe we should raise if format was explicitly provided.
                if self.timestamp_format:
                    raise LogParserError(f"Timestamp format mismatch: {ts_val}")
                pass

        message = str(data.get(self.message_key, ""))
        level = str(data.get(self.level_key)) if data.get(self.level_key) else None

        # Extract extra fields
        extra = {
            k: v
            for k, v in data.items()
            if k not in (self.timestamp_key, self.level_key, self.message_key)
        }

        return LogEntry(
            timestamp=timestamp, level=level, message=message, raw=line, extra=extra
        )


class RegexLogParser(LogParser):
    """Base parser for regex-based log formats."""

    def __init__(self, pattern: str, date_format: Optional[str] = None) -> None:
        try:
            self.pattern: Pattern[str] = re.compile(pattern)
        except re.error as e:
            raise ValueError(f"Invalid regex pattern: {e}") from e
        self.date_format = date_format

    def parse_line(self, line: str) -> LogEntry:
        if not line.strip():
            raise LogParserError("Empty line")

        match = self.pattern.match(line)
        if not match:
            raise LogParserError("Line does not match regex pattern")

        groups = match.groupdict()

        timestamp = None
        if "timestamp" in groups and self.date_format and groups["timestamp"]:
            try:
                timestamp = datetime.strptime(groups["timestamp"], self.date_format)
            except ValueError as e:
                # If date format is wrong, we might want to know
                raise LogParserError(f"Timestamp parsing failed: {e}") from e

        level = groups.get("level")
        message = groups.get("message", "")

        # Everything else is extra
        extra = {
            k: v
            for k, v in groups.items()
            if k not in ("timestamp", "level", "message") and v is not None
        }

        return LogEntry(
            timestamp=timestamp, level=level, message=message, raw=line, extra=extra
        )


class ApacheCommonParser(RegexLogParser):
    """
    Parser for Apache Common Log Format (CLF).
    Format: %h %l %u %t \"%r\" %>s %b
    """

    PATTERN = (
        r"^(?P<host>\S+) \S+ (?P<user>\S+) \[(?P<timestamp>[^\]]+)\] "
        r'"(?P<message>.*?)" (?P<status>\d{3}) (?P<size>\S+)'
    )
    DATE_FORMAT = "%d/%b/%Y:%H:%M:%S %z"

    def __init__(self) -> None:
        super().__init__(self.PATTERN, self.DATE_FORMAT)


class ApacheCombinedParser(RegexLogParser):
    """
    Parser for Apache Combined Log Format.
    Format: %h %l %u %t \"%r\" %>s %b \"%{Referer}i\" \"%{User-Agent}i\"
    """

    PATTERN = (
        r"^(?P<host>\S+) \S+ (?P<user>\S+) \[(?P<timestamp>[^\]]+)\] "
        r'"(?P<message>.*?)" (?P<status>\d{3}) (?P<size>\S+) '
        r'"(?P<referer>.*?)" "(?P<user_agent>.*?)"'
    )
    DATE_FORMAT = "%d/%b/%Y:%H:%M:%S %z"

    def __init__(self) -> None:
        super().__init__(self.PATTERN, self.DATE_FORMAT)


# Nginx combined is usually identical to Apache Combined
class NginxCombinedParser(ApacheCombinedParser):
    pass


class NginxErrorParser(RegexLogParser):
    """
    Parser for Nginx Error Log.
    Format example: 2023/10/25 10:00:00 [error] 123#123: *1 open() "/usr/..." failed ...
    """

    PATTERN = (
        r"^(?P<timestamp>\d{4}/\d{2}/\d{2} \d{2}:\d{2}:\d{2}) \[(?P<level>\w+)\] "
        r"(?P<pid>\d+)#(?P<tid>\d+): (?P<message>.*)"
    )
    DATE_FORMAT = "%Y/%m/%d %H:%M:%S"

    def __init__(self) -> None:
        super().__init__(self.PATTERN, self.DATE_FORMAT)


class SyslogParser(RegexLogParser):
    """
    Parser for basic RFC 3164 Syslog format (BSD syslog).
    Example: Oct 11 22:14:15 mymachine su: 'su root' failed for lonvick on /dev/pts/8
    """

    PATTERN = (
        r"^(?P<timestamp>[A-Z][a-z]{2}\s+\d+\s+\d{2}:\d{2}:\d{2})\s+"
        r"(?P<host>\S+)\s+"
        r"(?P<app>[^:]+):\s+"
        r"(?P<message>.*)"
    )
    DATE_FORMAT = "%b %d %H:%M:%S"

    def __init__(self) -> None:
        super().__init__(self.PATTERN, self.DATE_FORMAT)

    def parse_line(self, line: str) -> LogEntry:
        entry = super().parse_line(line)
        if entry.timestamp:
            # Fix year to current year because syslog doesn't provide it
            now = datetime.now()
            entry.timestamp = entry.timestamp.replace(year=now.year)
        return entry
