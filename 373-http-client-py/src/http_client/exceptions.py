"""
Custom exceptions for the HTTP client library.
"""


class HttpClientError(Exception):
    """Base exception for all HTTP client errors."""

    pass


class CircuitBreakerOpenError(HttpClientError):
    """Raised when the circuit breaker is open and requests are blocked."""

    pass


class MaxRetriesExceededError(HttpClientError):
    """Raised when the maximum number of retries has been exceeded."""

    pass


class RequestError(HttpClientError):
    """Raised when an underlying network or HTTP error occurs."""

    def __init__(self, message: str, status_code: int | None = None) -> None:
        super().__init__(message)
        self.status_code = status_code


class TimeoutError(HttpClientError):
    """Raised when a request times out."""

    pass
