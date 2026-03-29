from collections import Counter
from typing import Dict, List, Optional, Tuple

from .models import LogEntry


class LogAnalyzer:
    """Analyzes a collection of log entries to extract metrics and detect anomalies."""

    def __init__(self, entries: List[LogEntry]):
        self.entries = entries
        self._total_requests = len(entries)

    @property
    def total_requests(self) -> int:
        return self._total_requests

    def calculate_error_rate(self) -> float:
        """Calculates the percentage of requests with 4xx or 5xx status codes."""
        if self._total_requests == 0:
            return 0.0

        error_count = sum(1 for e in self.entries if 400 <= e.status_code < 600)
        return (error_count / self._total_requests) * 100

    def calculate_response_time_percentiles(
        self, percentiles: Optional[List[float]] = None
    ) -> Dict[str, float]:
        """
        Calculates the specified percentiles for response times using
        linear interpolation.
        """
        if percentiles is None:
            percentiles = [50, 95, 99]

        times = [e.response_time for e in self.entries if e.response_time is not None]

        if not times:
            return {f"p{p}": 0.0 for p in percentiles}

        times.sort()
        results = {}
        for p in percentiles:
            k = (len(times) - 1) * (p / 100.0)
            f = int(k)
            c = f + 1
            if c >= len(times):
                val = times[-1]
            else:
                fraction = k - f
                val = times[f] * (1 - fraction) + times[c] * fraction
            results[f"p{p}"] = val

        return results

    def get_top_endpoints(self, limit: int = 5) -> List[Tuple[str, int]]:
        """Returns the most frequently accessed endpoints."""
        if self._total_requests == 0:
            return []

        counter = Counter(e.path for e in self.entries)
        return counter.most_common(limit)

    def detect_anomalies(
        self, error_rate_threshold: float, latency_threshold: float
    ) -> List[str]:
        """
        Detects anomalies based on provided thresholds.

        Args:
            error_rate_threshold: Max acceptable error rate in percent (e.g., 5.0)
            latency_threshold: Max acceptable p95 latency in ms (e.g., 500.0)

        Returns:
            List of anomaly description strings.
        """
        anomalies = []

        # Check error rate
        current_error_rate = self.calculate_error_rate()
        if current_error_rate > error_rate_threshold:
            anomalies.append(
                f"High Error Rate: {current_error_rate:.2f}% "
                f"(Threshold: {error_rate_threshold}%)"
            )

        # Check latency (p95)
        percentiles = self.calculate_response_time_percentiles([95])
        p95 = percentiles.get("p95", 0.0)
        if p95 > latency_threshold:
            anomalies.append(
                f"High Latency (p95): {p95:.2f}ms (Threshold: {latency_threshold}ms)"
            )

        return anomalies
