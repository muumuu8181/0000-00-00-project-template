from unittest.mock import MagicMock

import pytest
from docker.errors import NotFound

from src.docker_client import DockerManagerError


def test_list_containers(docker_manager, mock_docker_client):
    """Test listing containers."""
    mock_container = MagicMock()
    mock_container.name = "test-container"
    mock_docker_client.containers.list.return_value = [mock_container]

    containers = docker_manager.list_containers()
    assert len(containers) == 1
    assert containers[0].name == "test-container"
    mock_docker_client.containers.list.assert_called_once()


def test_start_container_success(docker_manager, mock_docker_client):
    """Test starting a container successfully."""
    mock_container = MagicMock()
    mock_docker_client.containers.get.return_value = mock_container

    docker_manager.start_container("123")
    mock_container.start.assert_called_once()


def test_start_container_not_found(docker_manager, mock_docker_client):
    """Test starting a non-existent container."""
    mock_docker_client.containers.get.side_effect = NotFound("Container not found")

    with pytest.raises(DockerManagerError, match="Container 123 not found"):
        docker_manager.start_container("123")


def test_get_logs(docker_manager, mock_docker_client):
    """Test retrieving logs."""
    mock_container = MagicMock()
    mock_container.logs.return_value = b"log output"
    mock_docker_client.containers.get.return_value = mock_container

    logs = docker_manager.get_logs("123")
    assert logs == "log output"


def test_list_images(docker_manager, mock_docker_client):
    """Test listing images."""
    mock_image = MagicMock()
    mock_image.tags = ["test:latest"]
    mock_docker_client.images.list.return_value = [mock_image]

    images = docker_manager.list_images()
    assert len(images) == 1
    assert images[0].tags == ["test:latest"]


def test_get_image(docker_manager, mock_docker_client):
    """Test getting an image."""
    mock_image = MagicMock()
    mock_docker_client.images.get.return_value = mock_image
    img = docker_manager.get_image("img123")
    assert img == mock_image
    mock_docker_client.images.get.assert_called_with("img123")


def test_remove_image(docker_manager, mock_docker_client):
    """Test removing an image."""
    docker_manager.remove_image("img123")
    mock_docker_client.images.remove.assert_called_with(image="img123", force=False)


def test_get_volume(docker_manager, mock_docker_client):
    """Test getting a volume."""
    mock_volume = MagicMock()
    mock_docker_client.volumes.get.return_value = mock_volume
    vol = docker_manager.get_volume("vol1")
    assert vol == mock_volume
    mock_docker_client.volumes.get.assert_called_with("vol1")


def test_remove_volume(docker_manager, mock_docker_client):
    """Test removing a volume."""
    mock_volume = MagicMock()
    mock_docker_client.volumes.get.return_value = mock_volume
    docker_manager.remove_volume("vol1")
    mock_volume.remove.assert_called_with(force=False)
