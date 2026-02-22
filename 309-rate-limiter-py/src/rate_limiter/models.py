from dataclasses import dataclass


class RateLimitExceeded(Exception):
    """Exception raised when a rate limit is exceeded."""

    pass


@dataclass(frozen=True)
class TokenBucketConfig:
    """
    Configuration for Token Bucket algorithm.

    Attributes:
        capacity (int): The maximum number of tokens the bucket can hold.
        refill_rate (float): The rate at which tokens are added to the bucket (tokens per second).
    """

    capacity: int
    refill_rate: float

    def __post_init__(self) -> None:
        if self.capacity <= 0:
            raise ValueError("capacity must be positive")
        if self.refill_rate < 0:
            raise ValueError("refill_rate must be non-negative")


@dataclass(frozen=True)
class SlidingWindowConfig:
    """
    Configuration for Sliding Window (Log) algorithm.

    Attributes:
        limit (int): The maximum number of requests allowed in the window.
        window_seconds (float): The duration of the sliding window in seconds.
    """

    limit: int
    window_seconds: float

    def __post_init__(self) -> None:
        if self.limit <= 0:
            raise ValueError("limit must be positive")
        if self.window_seconds <= 0:
            raise ValueError("window_seconds must be positive")


@dataclass(frozen=True)
class FixedWindowConfig:
    """
    Configuration for Fixed Window algorithm.

    Attributes:
        limit (int): The maximum number of requests allowed in the window.
        window_seconds (float): The duration of the fixed window in seconds.
    """

    limit: int
    window_seconds: float

    def __post_init__(self) -> None:
        if self.limit <= 0:
            raise ValueError("limit must be positive")
        if self.window_seconds <= 0:
            raise ValueError("window_seconds must be positive")
