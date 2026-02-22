import asyncio
import logging
from typing import List, Optional

from .backend import Backend
from .config import LoadBalancerConfig

logger = logging.getLogger(__name__)


class LoadBalancer:
    def __init__(self, config: LoadBalancerConfig):
        self.config = config
        self.backends: List[Backend] = [
            Backend(url=b.url, health_check_path=config.health_check_path)
            for b in config.backends
        ]
        self.algorithm = config.algorithm
        self._rr_index = 0
        self._health_check_task: Optional[asyncio.Task[None]] = None

    async def start(self) -> None:
        """Start the background health check task."""
        logger.info("Starting Load Balancer health checks...")
        # Run initial health check immediately or wait?
        # Usually good to check immediately so we know status before traffic comes.
        # But for simplicity, we start loop which checks then sleeps.
        self._health_check_task = asyncio.create_task(self._health_check_loop())

    async def stop(self) -> None:
        """Stop the background health check task."""
        logger.info("Stopping Load Balancer health checks...")
        if self._health_check_task:
            self._health_check_task.cancel()
            try:
                await self._health_check_task
            except asyncio.CancelledError:
                pass

    async def _health_check_loop(self) -> None:
        """Periodically check the health of all backends."""
        while True:
            logger.debug("Running health checks...")
            try:
                # Run health checks concurrently
                await asyncio.gather(*[b.check_health() for b in self.backends])
            except Exception as e:
                logger.error(f"Error during health check loop: {e}")

            await asyncio.sleep(self.config.health_check_interval)

    def get_next_backend(self) -> Optional[Backend]:
        """
        Select the next backend based on the configured algorithm.
        Only healthy backends are considered.
        """
        healthy_backends = [b for b in self.backends if b.is_healthy]

        if not healthy_backends:
            return None

        if self.algorithm == "round_robin":
            # Round Robin logic
            backend = healthy_backends[self._rr_index % len(healthy_backends)]
            self._rr_index = (self._rr_index + 1) % len(healthy_backends)
            # Note: Reseting index to 0 or keeping it growing is fine.
            # Modulo arithmetic handles it.
            # Just need to be careful if list size changes drastically,
            # but here it's fine.
            return backend

        elif self.algorithm == "least_connections":
            # Least Connections logic
            # If multiple have same min connections, choose the first one (stable sort)
            return min(healthy_backends, key=lambda b: b.active_connections)

        return None
