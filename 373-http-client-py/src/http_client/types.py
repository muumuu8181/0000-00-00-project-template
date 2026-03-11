"""
Type definitions and configuration dataclasses.
"""

from dataclasses import dataclass, field


@dataclass(frozen=True)
class RetryConfig:
    """Configuration for retry logic."""

    max_retries: int = 3
    base_delay: float = 1.0  # seconds
    max_delay: float = 10.0  # seconds
    backoff_factor: float = 2.0
    retry_codes: frozenset[int] = field(
        default_factory=lambda: frozenset({408, 429, 500, 502, 503, 504})
    )


@dataclass(frozen=True)
class CircuitBreakerConfig:
    """Configuration for circuit breaker logic."""

    failure_threshold: int = 5
    recovery_timeout: float = 30.0  # seconds
    half_open_max_requests: int = 1


@dataclass(frozen=True)
class RequestConfig:
    """Per-request configuration."""

    timeout: float = 30.0
    retry: RetryConfig | None = None
    circuit_breaker: CircuitBreakerConfig | None = None
    # If None, use client-level defaults.
    # If explicitly passed, overrides defaults.
