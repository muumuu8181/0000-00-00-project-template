from datetime import datetime
from typing import List

import polars as pl
import pytest

from src.models import LogEntry
from src.processor import LogProcessor


@pytest.fixture
def sample_entries() -> List[LogEntry]:
    return [
        LogEntry(
            datetime(2023, 1, 1, 10, 0, 0), "src1", "INFO", "msg1", trace_id="t1"
        ),
        LogEntry(
            datetime(2023, 1, 1, 10, 0, 1), "src2", "ERROR", "msg2", trace_id="t2"
        ),
        LogEntry(
            datetime(2023, 1, 1, 10, 0, 2), "src1", "INFO", "msg3", trace_id="t1"
        ),
        LogEntry(
            datetime(2023, 1, 1, 10, 0, 3), "src3", "DEBUG", "msg4", trace_id=None
        ),
    ]


def test_log_processor_init(sample_entries: List[LogEntry]) -> None:
    processor = LogProcessor(sample_entries)
    assert processor.count == 4


def test_log_processor_filtering(sample_entries: List[LogEntry]) -> None:
    processor = LogProcessor(sample_entries)

    # Filter by level
    filtered = processor.filter_logs(level="ERROR")
    assert filtered.count == 1
    assert filtered.to_list()[0].message == "msg2"

    # Filter by source
    filtered_src = processor.filter_logs(source="src1")
    assert filtered_src.count == 2

    # Filter by time
    filtered_time = processor.filter_logs(start_time=datetime(2023, 1, 1, 10, 0, 2))
    assert filtered_time.count == 2  # msg3 and msg4

    # Filter by trace_id
    filtered_trace = processor.filter_logs(trace_id="t1")
    assert filtered_trace.count == 2


def test_log_processor_grouping(sample_entries: List[LogEntry]) -> None:
    processor = LogProcessor(sample_entries)
    grouped_df = processor.get_grouped_by_trace_id()

    # Should contain t1 and t2, but exclude null trace_id
    assert grouped_df.height == 3

    # Check counts per trace_id using Polars
    counts = grouped_df.group_by("trace_id").len()
    assert counts.filter(pl.col("trace_id") == "t1").select("len").item() == 2
    assert counts.filter(pl.col("trace_id") == "t2").select("len").item() == 1


def test_log_processor_empty() -> None:
    processor = LogProcessor([])
    assert processor.count == 0
    assert processor.filter_logs(level="INFO").count == 0
    assert len(processor.to_list()) == 0
