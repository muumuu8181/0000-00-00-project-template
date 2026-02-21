from unittest.mock import MagicMock

import pytest

from src.docker_client import DockerClient


@pytest.fixture
def mock_docker_client(mocker):
    """Mock the docker.from_env() call."""
    mock_client = MagicMock()
    mocker.patch("docker.from_env", return_value=mock_client)
    return mock_client


@pytest.fixture
def docker_manager(mock_docker_client):
    """Return a DockerClient instance with mocked backend."""
    return DockerClient()
