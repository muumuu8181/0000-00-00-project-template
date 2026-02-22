from unittest.mock import MagicMock, patch

import pytest

from src.sources import (
    DockerLogSource,
    FileLogSource,
    JournaldLogSource,
    LogSourceError,
)


def test_file_log_source(sample_log_file: str) -> None:
    source = FileLogSource(sample_log_file)
    logs = list(source.fetch_logs())

    assert len(logs) == 4

    # Check first log (unstructured regex)
    assert logs[0].level == "INFO"
    assert logs[0].message.strip() == "Started application"
    assert str(logs[0].timestamp) == "2023-10-27 10:00:00"

    # Check mixed log with trace_id in message
    # (regex should capture it? No, regex needs named group)
    # My regex in sources.py was:
    # r"(?P<timestamp>[\d\-\s:.]+)\s+(?P<level>\w+)\s+(?P<message>.*)"
    # It doesn't capture trace_id from message text automatically unless it's
    # in the pattern.
    # But the implementation of _parse_line in FileLogSource doesn't extract trace_id
    # from regex groups unless it's there.
    # It does pass `groups.get("trace_id")`.
    # So for text logs, trace_id is None unless I improve regex.
    # The third log has "trace_id=abc-123" in the message.
    assert logs[1].level == "DEBUG"
    assert "trace_id=abc-123" in logs[1].message

    # Check JSON log
    assert logs[3].level == "INFO"
    assert logs[3].message == "Recovered"
    assert logs[3].trace_id == "def-456"


def test_file_log_source_not_found() -> None:
    source = FileLogSource("non_existent_file.log")
    with pytest.raises(LogSourceError):
        list(source.fetch_logs())


@patch("subprocess.Popen")
def test_docker_log_source(mock_popen: MagicMock) -> None:
    mock_process = MagicMock()
    # Popen context manager support if used (not used in my code but good to have)
    mock_process.__enter__.return_value = mock_process
    mock_process.__exit__.return_value = None

    mock_process.stdout = [
        "2023-10-27T10:00:00.000000000Z INFO Container started",
        "2023-10-27T10:00:01.000000000Z "
        '{"level": "ERROR", "message": "Crash", "trace_id": "xyz"}',
    ]
    mock_process.wait.return_value = None
    mock_process.returncode = 0
    mock_popen.return_value = mock_process

    source = DockerLogSource("container_123")
    logs = list(source.fetch_logs())

    assert len(logs) == 2
    # Docker default parsing logic fallback
    # The timestamp is parsed, but message parsing depends on structure

    # First line: unstructured
    assert logs[0].level == "INFO"
    assert "Container started" in logs[0].message

    # Second line: structured message part
    assert logs[1].level == "ERROR"
    assert logs[1].message == "Crash"
    assert logs[1].trace_id == "xyz"


@patch("subprocess.Popen")
def test_journald_log_source(mock_popen: MagicMock) -> None:
    mock_process = MagicMock()
    # Simulating JSON lines output from journalctl -o json
    # timestamps are microseconds
    mock_process.stdout = [
        '{"__REALTIME_TIMESTAMP": "1698400800000000", "PRIORITY": "6", '
        '"MESSAGE": "Systemd info"}',
        '{"__REALTIME_TIMESTAMP": "1698400801000000", "PRIORITY": "3", '
        '"MESSAGE": "Systemd error", "trace_id": "sys-1"}',
    ]
    mock_process.returncode = 0
    mock_popen.return_value = mock_process

    source = JournaldLogSource("nginx")
    logs = list(source.fetch_logs())

    assert len(logs) == 2

    # Priority 6 -> INFO
    assert logs[0].level == "INFO"
    assert logs[0].message == "Systemd info"

    # Priority 3 -> ERROR
    assert logs[1].level == "ERROR"
    assert logs[1].trace_id == "sys-1"
