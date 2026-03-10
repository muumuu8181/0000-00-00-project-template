import logging
from typing import Any, cast

import docker
from docker.errors import APIError, DockerException, NotFound
from docker.models.containers import Container
from docker.models.images import Image
from docker.models.volumes import Volume

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class DockerManagerError(Exception):
    """Base exception for Docker Manager errors."""

    pass


class DockerClient:
    def __init__(self) -> None:
        try:
            self.client = docker.from_env()
        except DockerException as e:
            logger.error(f"Failed to initialize Docker client: {e}")
            raise DockerManagerError(f"Could not connect to Docker: {e}") from e

    def list_containers(self, all_containers: bool = True) -> list[Container]:
        """List Docker containers."""
        try:
            return cast(
                list[Container], self.client.containers.list(all=all_containers)
            )
        except APIError as e:
            logger.error(f"Error listing containers: {e}")
            raise DockerManagerError(f"Failed to list containers: {e}") from e

    def get_container(self, container_id: str) -> Container:
        """Get a specific container by ID."""
        try:
            return cast(Container, self.client.containers.get(container_id))
        except NotFound:
            raise DockerManagerError(f"Container {container_id} not found.") from None
        except APIError as e:
            raise DockerManagerError(f"Error retrieving container: {e}") from e

    def start_container(self, container_id: str) -> None:
        """Start a container."""
        try:
            container = self.get_container(container_id)
            container.start()
        except APIError as e:
            raise DockerManagerError(f"Failed to start container: {e}") from e

    def stop_container(self, container_id: str) -> None:
        """Stop a container."""
        try:
            container = self.get_container(container_id)
            container.stop()
        except APIError as e:
            raise DockerManagerError(f"Failed to stop container: {e}") from e

    def remove_container(self, container_id: str, force: bool = False) -> None:
        """Remove a container."""
        try:
            container = self.get_container(container_id)
            container.remove(force=force)
        except APIError as e:
            raise DockerManagerError(f"Failed to remove container: {e}") from e

    def get_logs(self, container_id: str, tail: int = 100) -> str:
        """Get logs from a container."""
        try:
            container = self.get_container(container_id)
            logs = container.logs(tail=tail, stream=False)
            if isinstance(logs, bytes):
                return logs.decode("utf-8", errors="replace")
            return str(logs)
        except APIError as e:
            raise DockerManagerError(f"Failed to retrieve logs: {e}") from e

    def list_images(self) -> list[Image]:
        """List Docker images."""
        try:
            return cast(list[Image], self.client.images.list())
        except APIError as e:
            raise DockerManagerError(f"Failed to list images: {e}") from e

    def get_image(self, image_id: str) -> Image:
        """Get a specific image by ID."""
        try:
            return cast(Image, self.client.images.get(image_id))
        except NotFound:
            raise DockerManagerError(f"Image {image_id} not found.") from None
        except APIError as e:
            raise DockerManagerError(f"Error retrieving image: {e}") from e

    def remove_image(self, image_id: str, force: bool = False) -> None:
        """Remove a Docker image."""
        try:
            self.client.images.remove(image=image_id, force=force)
        except APIError as e:
            raise DockerManagerError(f"Failed to remove image: {e}") from e

    def list_volumes(self) -> list[Volume]:
        """List Docker volumes."""
        try:
            return cast(list[Volume], self.client.volumes.list())
        except APIError as e:
            raise DockerManagerError(f"Failed to list volumes: {e}") from e

    def get_volume(self, volume_name: str) -> Volume:
        """Get a specific volume by name."""
        try:
            return cast(Volume, self.client.volumes.get(volume_name))
        except NotFound:
            raise DockerManagerError(f"Volume {volume_name} not found.") from None
        except APIError as e:
            raise DockerManagerError(f"Error retrieving volume: {e}") from e

    def remove_volume(self, volume_name: str, force: bool = False) -> None:
        """Remove a Docker volume."""
        try:
            volume = self.get_volume(volume_name)
            volume.remove(force=force)
        except APIError as e:
            raise DockerManagerError(f"Failed to remove volume: {e}") from e

    def prune_volumes(self) -> dict[str, Any]:
        """Prune unused volumes."""
        try:
            return cast(dict[str, Any], self.client.volumes.prune())
        except APIError as e:
            raise DockerManagerError(f"Failed to prune volumes: {e}") from e
