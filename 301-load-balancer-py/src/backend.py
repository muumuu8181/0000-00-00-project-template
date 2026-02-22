import logging
from dataclasses import dataclass
import aiohttp
from urllib.parse import urljoin

logger = logging.getLogger(__name__)


@dataclass
class Backend:
    """Represents a backend server."""

    url: str
    health_check_path: str = "/health"
    is_healthy: bool = True
    active_connections: int = 0

    async def check_health(self, timeout: float = 2.0) -> bool:
        """
        Check if the backend is healthy by making a GET request to the health check path.
        Returns:
            True if healthy (200 OK), False otherwise.
        """
        # Ensure url ends with / if path doesn't start with / or handle join correctly
        # urljoin handles it correctly if base ends with / or not, but path should ideally start with /
        # If health_check_path is "health", and url is "http://localhost:8000", result is "http://localhost:8000/health"
        # If health_check_path is "/health", result is also "http://localhost:8000/health"

        url = urljoin(self.url, self.health_check_path)
        try:
            timeout_obj = aiohttp.ClientTimeout(total=timeout)
            async with aiohttp.ClientSession(timeout=timeout_obj) as session:
                async with session.get(url) as resp:
                    if resp.status == 200:
                        self.is_healthy = True
                        logger.debug(f"Health check passed for {self.url}")
                        return True
                    else:
                        logger.warning(
                            f"Health check failed for {self.url}: Status {resp.status}"
                        )
        except Exception as e:
            logger.warning(f"Health check failed for {self.url}: {e}")

        self.is_healthy = False
        return False

    def increment_connections(self) -> None:
        """Increment the active connection count."""
        self.active_connections += 1

    def decrement_connections(self) -> None:
        """Decrement the active connection count."""
        if self.active_connections > 0:
            self.active_connections -= 1
