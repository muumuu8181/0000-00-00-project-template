from datetime import datetime, timezone

import pytest

from log_analyzer.analyzer import LogAnalyzer
from log_analyzer.models import LogEntry


def create_entry(path="/", status=200, time=100.0):
    return LogEntry(
        timestamp=datetime.now(timezone.utc),
        method="GET",
        path=path,
        status_code=status,
        response_size=100,
        response_time=time,
    )


@pytest.fixture
def entries():
    return [
        create_entry(path="/api/ok", status=200, time=50.0),
        create_entry(path="/api/ok", status=200, time=150.0),
        create_entry(path="/api/error", status=500, time=200.0),
        create_entry(path="/api/slow", status=200, time=1000.0),
        create_entry(path="/api/ok", status=200, time=100.0),
    ]


class TestLogAnalyzer:
    def test_total_requests(self, entries):
        analyzer = LogAnalyzer(entries)
        assert analyzer.total_requests == 5

    def test_error_rate(self, entries):
        analyzer = LogAnalyzer(entries)
        # 1 error out of 5 = 20%
        assert analyzer.calculate_error_rate() == 20.0

    def test_error_rate_empty(self):
        analyzer = LogAnalyzer([])
        assert analyzer.calculate_error_rate() == 0.0

    def test_response_time_percentiles(self, entries):
        analyzer = LogAnalyzer(entries)
        # Times: 50, 100, 150, 200, 1000
        # Sorted: 50, 100, 150, 200, 1000
        # p50 (median): 150.0
        # p95: index 3.8 -> 200*0.2 + 1000*0.8 = 40 + 800 = 840

        percentiles = analyzer.calculate_response_time_percentiles([50, 95])
        assert percentiles["p50"] == 150.0
        assert percentiles["p95"] == pytest.approx(840.0)

    def test_response_time_percentiles_empty(self):
        analyzer = LogAnalyzer([])
        percentiles = analyzer.calculate_response_time_percentiles([50, 95])
        assert percentiles["p50"] == 0.0
        assert percentiles["p95"] == 0.0

    def test_top_endpoints(self, entries):
        analyzer = LogAnalyzer(entries)
        top = analyzer.get_top_endpoints(3)
        assert len(top) == 3
        assert top[0] == ("/api/ok", 3)

        # Check remaining items (order might vary)
        remaining = {top[1], top[2]}
        assert ("/api/error", 1) in remaining
        assert ("/api/slow", 1) in remaining

    def test_top_endpoints_empty(self):
        analyzer = LogAnalyzer([])
        assert analyzer.get_top_endpoints() == []

    def test_detect_anomalies(self, entries):
        analyzer = LogAnalyzer(entries)
        # Error rate 20%, p95 ~840ms

        # Test no anomalies
        anomalies = analyzer.detect_anomalies(
            error_rate_threshold=25.0, latency_threshold=1000.0
        )
        assert len(anomalies) == 0

        # Test error rate anomaly
        anomalies = analyzer.detect_anomalies(
            error_rate_threshold=10.0, latency_threshold=1000.0
        )
        assert len(anomalies) == 1
        assert "High Error Rate" in anomalies[0]

        # Test latency anomaly
        anomalies = analyzer.detect_anomalies(
            error_rate_threshold=25.0, latency_threshold=500.0
        )
        assert len(anomalies) == 1
        assert "High Latency" in anomalies[0]

        # Test both
        anomalies = analyzer.detect_anomalies(
            error_rate_threshold=10.0, latency_threshold=500.0
        )
        assert len(anomalies) == 2
