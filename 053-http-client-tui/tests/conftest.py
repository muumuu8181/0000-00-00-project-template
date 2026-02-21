import pytest

from src.models import APIRequest


@pytest.fixture
def sample_request() -> APIRequest:
    return APIRequest(
        method="GET",
        url="https://api.example.com/test",
        headers={"X-Test": "True"},
    )
