import time

import pytest

from http_client.circuit_breaker import (
    CircuitBreaker,
    CircuitBreakerOpenError,
    CircuitState,
)
from http_client.types import CircuitBreakerConfig


@pytest.fixture
def config():
    return CircuitBreakerConfig(
        failure_threshold=3,
        recovery_timeout=0.1,  # Short timeout for testing
        half_open_max_requests=1,
    )


@pytest.fixture
def cb(config):
    return CircuitBreaker(config)


def test_initial_state(cb):
    assert cb.state == CircuitState.CLOSED
    cb.allow_request()  # Should not raise


def test_failure_opens_circuit(cb):
    cb.record_failure()
    assert cb.state == CircuitState.CLOSED
    cb.record_failure()
    assert cb.state == CircuitState.CLOSED
    cb.record_failure()
    # Now threshold reached (3)
    assert cb.state == CircuitState.OPEN

    with pytest.raises(CircuitBreakerOpenError):
        cb.allow_request()


def test_recovery_transition(cb):
    # Open the circuit
    for _ in range(3):
        cb.record_failure()
    assert cb.state == CircuitState.OPEN

    # Wait for recovery timeout
    time.sleep(0.2)

    # Next call should transition to HALF_OPEN
    assert cb.state == CircuitState.HALF_OPEN

    # Allow one request
    cb.allow_request()

    # Second request should be blocked (max requests = 1)
    with pytest.raises(CircuitBreakerOpenError, match="HALF_OPEN"):
        cb.allow_request()


def test_success_closes_circuit(cb):
    # Open -> Half-Open
    for _ in range(3):
        cb.record_failure()
    time.sleep(0.2)
    assert cb.state == CircuitState.HALF_OPEN

    cb.allow_request()
    cb.record_success()

    assert cb.state == CircuitState.CLOSED
    cb.allow_request()  # Should be allowed


def test_failure_reopens_circuit(cb):
    # Open -> Half-Open
    for _ in range(3):
        cb.record_failure()
    time.sleep(0.2)
    assert cb.state == CircuitState.HALF_OPEN

    cb.allow_request()
    cb.record_failure()

    assert cb.state == CircuitState.OPEN
    with pytest.raises(CircuitBreakerOpenError):
        cb.allow_request()
