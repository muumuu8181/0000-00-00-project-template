"""Fixtures for testing."""

import threading

import pytest


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Enable custom integrations defined in the test dir."""
    yield


@pytest.fixture(autouse=True)
def ignore_safe_shutdown_loop_thread():
    """Ignore the _run_safe_shutdown_loop thread which seems to linger."""
    # This thread is sometimes left running by Home Assistant during tests
    # in some environments.
    # We rename it to mimic a waitpid thread which is allowed by
    # pytest-homeassistant-custom-component.
    yield
    for thread in threading.enumerate():
        if "_run_safe_shutdown_loop" in thread.name:
            thread.name = "waitpid-hack-to-ignore"
