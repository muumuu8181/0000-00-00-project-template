from abc import ABC, abstractmethod


class AbstractRateLimiter(ABC):
    """
    Abstract base class for rate limiters.
    """

    @abstractmethod
    async def acquire(self, key: str) -> bool:
        """
        Attempt to acquire a rate limit token for the given key.

        Args:
            key (str): The unique identifier for the entity (e.g., user ID, IP).

        Returns:
            bool: True if the request is allowed, False if the rate limit is exceeded.
        """
        pass
