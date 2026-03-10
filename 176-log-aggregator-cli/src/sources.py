import json
import re
import subprocess
from abc import ABC, abstractmethod
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, Iterator, List, Optional

from dateutil import parser as date_parser

from .models import LogEntry


class LogSourceError(Exception):
    """Base exception for log source errors."""
    pass


class LogSource(ABC):
    """Abstract base class for log sources."""

    @abstractmethod
    def fetch_logs(self) -> Iterator[LogEntry]:
        """Fetch logs from the source and yield LogEntry objects."""
        pass


class FileLogSource(LogSource):
    """Reads logs from a file (JSON or text)."""

    def __init__(self, filepath: str, log_pattern: Optional[str] = None):
        self.filepath = Path(filepath)
        self.log_pattern = log_pattern
        # Default pattern: ISO8601-ish timestamp at start, then level, then message
        # Example: 2023-01-01 12:00:00 INFO Some message
        if not self.log_pattern:
            self.log_pattern = (
                r"(?P<timestamp>[\d\-\s:.]+)\s+(?P<level>\w+)\s+(?P<message>.*)"
            )
        assert self.log_pattern is not None

    def fetch_logs(self) -> Iterator[LogEntry]:
        if not self.filepath.exists():
            raise LogSourceError(f"File not found: {self.filepath}")

        try:
            with open(self.filepath, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if not line:
                        continue
                    yield self._parse_line(line)
        except Exception as e:
            raise LogSourceError(f"Error reading file {self.filepath}: {str(e)}") from e

    def _parse_line(self, line: str) -> LogEntry:
        # Try JSON first
        try:
            data = json.loads(line)
            return self._parse_json(data)
        except json.JSONDecodeError:
            pass

        # Try Regex
        pattern = self.log_pattern
        assert pattern is not None
        match = re.match(pattern, line)
        if match:
            groups = match.groupdict()
            return LogEntry(
                timestamp=self._parse_timestamp(groups.get("timestamp", "")),
                source=str(self.filepath),
                level=groups.get("level", "UNKNOWN"),
                message=groups.get("message", line),
                trace_id=groups.get("trace_id"),
                metadata=groups,
            )

        # Fallback
        return LogEntry(
            timestamp=datetime.now(), # Or minimal generic timestamp
            source=str(self.filepath),
            level="UNKNOWN",
            message=line
        )

    def _parse_json(self, data: Dict[str, Any]) -> LogEntry:
        # Heuristics for JSON keys
        ts = data.get("timestamp") or data.get("time") or data.get("date")
        level = data.get("level") or data.get("severity") or "INFO"
        msg = data.get("message") or data.get("msg") or str(data)
        trace_id = data.get("trace_id") or data.get("traceId")

        return LogEntry(
            timestamp=self._parse_timestamp(str(ts)) if ts else datetime.now(),
            source=str(self.filepath),
            level=str(level).upper(),
            message=str(msg),
            trace_id=str(trace_id) if trace_id else None,
            metadata=data
        )

    def _parse_timestamp(self, ts_str: str) -> datetime:
        try:
            return date_parser.parse(ts_str)
        except Exception:
            return datetime.now()


class CommandLogSource(LogSource):
    """Base class for sources that run a subprocess command."""

    def __init__(self, command: List[str], source_name: str):
        self.command = command
        self.source_name = source_name

    def fetch_logs(self) -> Iterator[LogEntry]:
        try:
            # We assume the command outputs JSON lines or simple text.
            # For this implementation, we'll try to execute and read stdout.
            process = subprocess.Popen(
                self.command,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )

            if process.stdout:
                for line in process.stdout:
                    yield self._parse_line(line.strip())

            process.wait()
            if process.returncode != 0:
                # We might log an error here or just raise
                err = process.stderr.read() if process.stderr else ""
                raise LogSourceError(
                    f"Command failed with code {process.returncode}: {err}"
                )

        except FileNotFoundError as e:
            raise LogSourceError(f"Command not found: {self.command[0]}") from e
        except Exception as e:
            cmd_str = " ".join(self.command)
            raise LogSourceError(f"Error running command {cmd_str}: {str(e)}") from e

    def _parse_line(self, line: str) -> LogEntry:
        # Similar logic to FileLogSource, try JSON then fallback
        try:
            data = json.loads(line)
            ts = data.get("timestamp") or data.get("time")
            return LogEntry(
                timestamp=date_parser.parse(str(ts)) if ts else datetime.now(),
                source=self.source_name,
                level=(data.get("level") or "INFO").upper(),
                message=data.get("message") or str(data),
                trace_id=data.get("trace_id"),
                metadata=data
            )
        except (json.JSONDecodeError, ValueError):
            return LogEntry(
                timestamp=datetime.now(),
                source=self.source_name,
                level="INFO",
                message=line
            )


class DockerLogSource(CommandLogSource):
    """Fetches logs from a Docker container using `docker logs`."""

    def __init__(self, container_id: str):
        # We use --timestamps so we can parse time.
        # Docker logs format is tricky to parse perfectly without structured
        # logging driver, but we'll do our best.
        super().__init__(
            command=["docker", "logs", "--timestamps", container_id],
            source_name=f"docker:{container_id}"
        )

    def _parse_line(self, line: str) -> LogEntry:
        # Docker default format with timestamps:
        # "2023-01-01T12:00:00.000000000Z message content"
        parts = line.split(" ", 1)
        if len(parts) == 2:
            ts_str, msg = parts
            try:
                ts = date_parser.parse(ts_str)
                # Try to parse the message part as JSON if possible
                try:
                    data = json.loads(msg)
                    return LogEntry(
                        timestamp=ts,
                        source=self.source_name,
                        level=(data.get("level") or "INFO").upper(),
                        message=data.get("message") or str(data),
                        trace_id=data.get("trace_id"),
                        metadata=data
                    )
                except json.JSONDecodeError:
                    return LogEntry(
                        timestamp=ts,
                        source=self.source_name,
                        level="INFO",
                        message=msg.strip()
                    )
            except ValueError:
                pass

        return super()._parse_line(line)


class JournaldLogSource(CommandLogSource):
    """Fetches logs from journald using `journalctl`."""

    def __init__(self, unit: Optional[str] = None):
        cmd = ["journalctl", "-o", "json"]
        name = "journald"
        if unit:
            cmd.extend(["-u", unit])
            name += f":{unit}"

        super().__init__(command=cmd, source_name=name)

    def _parse_line(self, line: str) -> LogEntry:
        # journalctl -o json outputs valid JSON lines
        try:
            data = json.loads(line)
            # journald specific fields
            # __REALTIME_TIMESTAMP is in microseconds
            ts_micro = int(data.get("__REALTIME_TIMESTAMP", 0))
            ts = datetime.fromtimestamp(ts_micro / 1_000_000)

            message = data.get("MESSAGE", "")
            severity = data.get(
                "PRIORITY", "INFO"
            )  # actually integer, but we keep generic

            # Map syslog priority to levels (approx)
            # 0-3: ERROR, 4: WARN, 5-6: INFO, 7: DEBUG
            prio = int(severity) if str(severity).isdigit() else 6
            if prio <= 3:
                level = "ERROR"
            elif prio == 4:
                level = "WARN"
            else:
                level = "INFO"

            return LogEntry(
                timestamp=ts,
                source=self.source_name,
                level=level,
                message=str(message),
                trace_id=data.get("trace_id"), # Custom field if present
                metadata=data
            )
        except Exception:
             return super()._parse_line(line)
