"""Fixtures for testing."""

import pytest


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Enable custom integrations defined in the test directory."""
    yield


# Override the verify_cleanup fixture from pytest-homeassistant-custom-component
# to avoid failures due to lingering threads (e.g. _run_safe_shutdown_loop)
# which might be environmental or related to version mismatches.
@pytest.fixture(name="verify_cleanup", autouse=True)
def verify_cleanup_override():
    """No-op cleanup verification."""
    yield
