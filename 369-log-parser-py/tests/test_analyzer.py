import pytest
from datetime import datetime, timedelta
from log_parser import LogAnalyzer, LogEntry


@pytest.fixture
def log_entries():
    base_time = datetime(2023, 10, 27, 10, 0, 0)
    entries = [
        LogEntry(
            timestamp=base_time,
            level="INFO",
            message="Start",
            raw="raw1",
            extra={"user": "alice", "ip": "10.0.0.1"},
        ),
        LogEntry(
            timestamp=base_time + timedelta(minutes=10),
            level="ERROR",
            message="Failed connection",
            raw="raw2",
            extra={"user": "bob", "ip": "10.0.0.2"},
        ),
        LogEntry(
            timestamp=base_time + timedelta(minutes=20),
            level="INFO",
            message="Processing",
            raw="raw3",
            extra={"user": "alice", "ip": "10.0.0.1"},
        ),
        LogEntry(
            timestamp=base_time + timedelta(hours=1, minutes=5),
            level="WARN",
            message="Slow query",
            raw="raw4",
            extra={"user": "charlie", "ip": "10.0.0.3"},
        ),
        LogEntry(
            timestamp=None, level="DEBUG", message="No time", raw="raw5", extra={}
        ),
    ]
    return entries


def test_filter_by_level(log_entries):
    analyzer = LogAnalyzer(log_entries)
    infos = analyzer.filter_by_level("INFO")
    assert len(infos.get_entries()) == 2
    assert all(e.level == "INFO" for e in infos.get_entries())


def test_filter_by_time_range(log_entries):
    analyzer = LogAnalyzer(log_entries)
    start = datetime(2023, 10, 27, 10, 5, 0)
    end = datetime(2023, 10, 27, 11, 0, 0)
    filtered = analyzer.filter_by_time_range(start, end)
    # Should match the second entry (10:10) and third (10:20)
    # Fourth is 11:05 (outside)
    assert len(filtered.get_entries()) == 2
    assert filtered.get_entries()[0].message == "Failed connection"


def test_filter_by_pattern(log_entries):
    analyzer = LogAnalyzer(log_entries)
    # Search in message
    failed = analyzer.filter_by_pattern("message", r"Failed")
    assert len(failed.get_entries()) == 1
    assert failed.get_entries()[0].level == "ERROR"

    # Search in extra field
    alice_logs = analyzer.filter_by_pattern("user", r"alice")
    assert len(alice_logs.get_entries()) == 2


def test_count_by_level(log_entries):
    analyzer = LogAnalyzer(log_entries)
    counts = analyzer.count_by_level()
    assert counts["INFO"] == 2
    assert counts["ERROR"] == 1
    assert counts["WARN"] == 1
    assert counts["DEBUG"] == 1


def test_count_by_field(log_entries):
    analyzer = LogAnalyzer(log_entries)
    # Count by user
    user_counts = analyzer.count_by_field("user")
    assert user_counts["alice"] == 2
    assert user_counts["bob"] == 1
    assert user_counts["charlie"] == 1

    # Count by ip
    ip_counts = analyzer.count_by_field("ip")
    assert ip_counts["10.0.0.1"] == 2


def test_count_over_time(log_entries):
    analyzer = LogAnalyzer(log_entries)
    # 1h interval
    # 10:00, 10:10, 10:20 -> 10:00 bucket (3 entries)
    # 11:05 -> 11:00 bucket (1 entry)
    # No time -> skipped
    counts = analyzer.count_over_time("1h")
    assert counts["2023-10-27 10:00"] == 3
    assert counts["2023-10-27 11:00"] == 1


def test_count_over_time_minutes(log_entries):
    analyzer = LogAnalyzer(log_entries)
    # 10:00 -> 1
    # 10:10 -> 1
    # 10:20 -> 1
    # 11:05 -> 1
    counts = analyzer.count_over_time("1m")
    assert counts["2023-10-27 10:00"] == 1
    assert counts["2023-10-27 10:10"] == 1
    assert len(counts) == 4


def test_empty_analyzer():
    analyzer = LogAnalyzer([])
    assert analyzer.count_by_level() == {}
    assert len(analyzer.filter_by_level("INFO").get_entries()) == 0


def test_filter_by_pattern_falsy_value(log_entries):
    # Add an entry with falsy value (0)
    entry_with_zero = LogEntry(
        timestamp=datetime.now(),
        level="INFO",
        message="Zero check",
        raw="raw_zero",
        extra={"count": 0},
    )
    entries = log_entries + [entry_with_zero]
    analyzer = LogAnalyzer(entries)

    # Filter for '0'
    filtered = analyzer.filter_by_pattern("count", r"^0$")
    assert len(filtered.get_entries()) == 1
    assert filtered.get_entries()[0].extra["count"] == 0
