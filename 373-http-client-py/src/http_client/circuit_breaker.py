"""
Circuit Breaker implementation.
"""

import logging
import time
from enum import Enum, auto

from .exceptions import CircuitBreakerOpenError
from .types import CircuitBreakerConfig

logger = logging.getLogger(__name__)


class CircuitState(Enum):
    """State of the circuit breaker."""

    CLOSED = auto()
    OPEN = auto()
    HALF_OPEN = auto()


class CircuitBreaker:
    """
    Circuit Breaker pattern implementation.

    States:
    - CLOSED: Requests are allowed. Failures are counted.
    - OPEN: Requests are blocked. After a timeout, transitions to HALF_OPEN.
    - HALF_OPEN: A limited number of requests are allowed to test the service.
    """

    def __init__(self, config: CircuitBreakerConfig) -> None:
        self.config = config
        self._state = CircuitState.CLOSED
        self._failure_count = 0
        self._last_failure_time = 0.0
        self._half_open_requests = 0

    @property
    def state(self) -> CircuitState:
        """Current state of the circuit breaker."""
        # Check if we should transition from OPEN to HALF_OPEN
        if self._state == CircuitState.OPEN:
            elapsed = time.monotonic() - self._last_failure_time
            if elapsed > self.config.recovery_timeout:
                self._transition_to(CircuitState.HALF_OPEN)
        return self._state

    def allow_request(self) -> None:
        """
        Check if a request is allowed.

        Raises:
            CircuitBreakerOpenError: If the circuit is open.
        """
        state = self.state  # triggers potential state update

        if state == CircuitState.OPEN:
            raise CircuitBreakerOpenError(
                f"Circuit is OPEN. Failures: {self._failure_count}"
            )

        if state == CircuitState.HALF_OPEN:
            if self._half_open_requests >= self.config.half_open_max_requests:
                raise CircuitBreakerOpenError(
                    "Circuit is HALF_OPEN. Max requests exceeded."
                )
            self._half_open_requests += 1

    def record_success(self) -> None:
        """Record a successful request."""
        if self._state == CircuitState.HALF_OPEN:
            self._transition_to(CircuitState.CLOSED)
            self._half_open_requests = 0
        elif self._state == CircuitState.CLOSED:
            # Optional: reset failure count on success in CLOSED state
            # Depending on implementation (consecutive failures vs rolling window)
            # Simple implementation: reset on success
            self._failure_count = 0

    def record_failure(self) -> None:
        """Record a failed request."""
        self._failure_count += 1
        self._last_failure_time = time.monotonic()

        if self._state == CircuitState.CLOSED:
            if self._failure_count >= self.config.failure_threshold:
                self._transition_to(CircuitState.OPEN)
        elif self._state == CircuitState.HALF_OPEN:
            self._transition_to(CircuitState.OPEN)

    def _transition_to(self, new_state: CircuitState) -> None:
        """Transition the circuit breaker to a new state."""
        logger.info(
            "CircuitBreaker state transition: %s -> %s",
            self._state.name,
            new_state.name,
        )
        self._state = new_state
        if new_state == CircuitState.OPEN:
            self._last_failure_time = time.monotonic()
        elif new_state == CircuitState.CLOSED:
            self._failure_count = 0
            self._half_open_requests = 0
