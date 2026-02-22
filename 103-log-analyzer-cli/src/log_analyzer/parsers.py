import json
import re
from abc import ABC, abstractmethod
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterator, Optional

from .models import LogEntry


class LogParser(ABC):
    """Abstract base class for log parsers."""

    @abstractmethod
    def parse_line(self, line: str) -> Optional[LogEntry]:
        """Parses a single line of log into a LogEntry object."""
        pass

    def parse_file(self, filepath: Path) -> Iterator[LogEntry]:
        """Parses an entire log file, yielding LogEntry objects."""
        if not filepath.exists():
            raise FileNotFoundError(f"File not found: {filepath}")

        with filepath.open("r", encoding="utf-8") as f:
            for _, line in enumerate(f, 1):
                try:
                    entry = self.parse_line(line.strip())
                    if entry:
                        yield entry
                except Exception:
                    # In a real app, we might use logging.warning here
                    # print(f"Warning: Failed to parse line {line_num}: {e}")
                    continue


class JsonParser(LogParser):
    """Parser for structured JSON logs."""

    def parse_line(self, line: str) -> Optional[LogEntry]:
        if not line:
            return None
        try:
            data = json.loads(line)

            # Extract timestamp
            # JSON logs often use ISO 8601 strings or unix timestamps
            ts_raw = data.get("timestamp") or data.get("time") or data.get("date")
            if not ts_raw:
                # Fallback: current time? No, better to skip or fail.
                return None

            if isinstance(ts_raw, (int, float)):
                timestamp = datetime.fromtimestamp(ts_raw, timezone.utc)
            else:
                # Handle ISO format
                # If Z is present, replace with +00:00 for python < 3.11 compatibility
                # (though fromisoformat supports Z in 3.11+)
                if ts_raw.endswith("Z"):
                    ts_raw = ts_raw[:-1] + "+00:00"
                try:
                    timestamp = datetime.fromisoformat(ts_raw)
                except ValueError:
                    # Fallback for common simple formats?
                    return None

            # Extract request details
            method = data.get("method", "UNKNOWN")
            path = data.get("path") or data.get("url") or "/"

            # Status
            status = data.get("status") or data.get("status_code") or 0
            try:
                status = int(status)
            except (ValueError, TypeError):
                status = 0

            # Size
            size = (
                data.get("size") or data.get("response_size") or data.get("bytes") or 0
            )
            try:
                size = int(size)
            except (ValueError, TypeError):
                size = 0

            # Response time
            time_taken = (
                data.get("time_taken")
                or data.get("response_time")
                or data.get("duration")
            )
            try:
                response_time = float(time_taken) if time_taken is not None else None
            except (ValueError, TypeError):
                response_time = None

            return LogEntry(
                timestamp=timestamp,
                method=method,
                path=path,
                status_code=status,
                response_size=size,
                response_time=response_time,
            )
        except (json.JSONDecodeError, ValueError):
            return None


class RegexParser(LogParser):
    """
    Generic parser using regex patterns.
    Requires the regex to have named groups:
    - timestamp (required)
    - request (containing 'METHOD PATH ...') OR method AND path
    - status
    - size
    - response_time (optional)
    """

    def __init__(self, pattern: str, date_format: str = "%d/%b/%Y:%H:%M:%S %z"):
        try:
            self.pattern = re.compile(pattern)
        except re.error as e:
            raise ValueError(f"Invalid regex pattern: {e}") from e
        self.date_format = date_format

    def parse_line(self, line: str) -> Optional[LogEntry]:
        match = self.pattern.search(
            line
        )  # search is more lenient than match (allows prefix garbage)
        if not match:
            return None

        data = match.groupdict()

        # 1. Timestamp
        ts_str = data.get("timestamp")
        if not ts_str:
            return None
        try:
            timestamp = datetime.strptime(ts_str, self.date_format)
        except ValueError:
            return None

        # 2. Method & Path
        method = data.get("method")
        path = data.get("path")

        if not method or not path:
            request = data.get("request")
            if request:
                # Typical request line: "GET /api/v1/users HTTP/1.1"
                parts = request.split()
                if len(parts) >= 2:
                    method = parts[0]
                    path = parts[1]
                else:
                    method = "UNKNOWN"
                    path = request
            else:
                method = method or "UNKNOWN"
                path = path or "/"

        # 3. Status
        try:
            status = int(data.get("status", 0))
        except (ValueError, TypeError):
            status = 0

        # 4. Size
        size_str = data.get("size", "0")
        try:
            size = 0 if size_str == "-" else int(size_str)
        except (ValueError, TypeError):
            size = 0

        # 5. Response Time
        time_str = data.get("response_time")
        try:
            response_time = float(time_str) if time_str and time_str != "-" else None
        except (ValueError, TypeError):
            response_time = None

        return LogEntry(
            timestamp=timestamp,
            method=method,
            path=path,
            status_code=status,
            response_size=size,
            response_time=response_time,
        )


class ApacheParser(RegexParser):
    """
    Parser for Apache Common and Combined Log Formats.
    """

    # 127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326
    PATTERN = (
        r"^(\S+) \S+ \S+ \[(?P<timestamp>.*?)\] "
        r'"(?P<request>.*?)" (?P<status>\d{3}) (?P<size>\S+)'
    )

    def __init__(self) -> None:
        super().__init__(self.PATTERN, "%d/%b/%Y:%H:%M:%S %z")


class NginxParser(RegexParser):
    """
    Parser for default Nginx Log Format.
    """

    # Almost identical to Apache for default formats
    PATTERN = (
        r"^(\S+) \S+ \S+ \[(?P<timestamp>.*?)\] "
        r'"(?P<request>.*?)" (?P<status>\d{3}) (?P<size>\S+)'
    )

    def __init__(self) -> None:
        super().__init__(self.PATTERN, "%d/%b/%Y:%H:%M:%S %z")
