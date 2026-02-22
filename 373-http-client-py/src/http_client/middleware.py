"""
Middleware implementation for the HTTP client.
"""

import asyncio
import logging
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from typing import Any, Protocol

from aiohttp import ClientError, ClientResponse

from .exceptions import HttpClientError, MaxRetriesExceededError, TimeoutError
from .types import RequestConfig, RetryConfig

logger = logging.getLogger(__name__)


@dataclass
class RequestContext:
    """Context for a request passing through middleware."""

    method: str
    url: str
    kwargs: dict[str, Any] = field(default_factory=dict)

    @property
    def config(self) -> RequestConfig | None:
        """Helper to access RequestConfig from kwargs."""
        return self.kwargs.get("request_config")


# Type alias for the next middleware in the chain
NextMiddleware = Callable[[RequestContext], Awaitable[ClientResponse]]


class Middleware(Protocol):
    """Protocol for middleware components."""

    async def __call__(
        self, context: RequestContext, next_middleware: NextMiddleware
    ) -> ClientResponse:
        """Process the request and/or response."""
        ...


class LoggingMiddleware:
    """Middleware for logging requests and responses."""

    async def __call__(
        self, context: RequestContext, next_middleware: NextMiddleware
    ) -> ClientResponse:
        """Log the request and response."""
        logger.info(f"Request: {context.method} {context.url}")
        logger.debug(f"Request kwargs: {context.kwargs}")

        try:
            response = await next_middleware(context)
            logger.info(
                f"Response: {response.status} {response.reason} for {context.url}"
            )
            return response
        except Exception as e:
            logger.error(f"Request failed: {context.method} {context.url} - {e}")
            raise


class RetryMiddleware:
    """Middleware for handling retries with exponential backoff."""

    async def __call__(
        self, context: RequestContext, next_middleware: NextMiddleware
    ) -> ClientResponse:
        """Retry the request on failure or specific status codes."""
        config = context.config

        # If no config provided, we assume no retry strategy unless defaulted elsewhere.
        if not config or not config.retry:
            return await next_middleware(context)

        # Explicitly cast to satisfy mypy since we checked for None above
        retry_config = config.retry
        retries = 0

        while True:
            try:
                response = await next_middleware(context)

                # Check if status code warrants a retry
                if response.status in retry_config.retry_codes:
                    if retries >= retry_config.max_retries:
                        logger.warning(
                            f"Max retries reached for {context.url} "
                            f"with status {response.status}"
                        )
                        return response

                    logger.warning(
                        f"Retrying {context.url} due to status {response.status} "
                        f"({retries + 1}/{retry_config.max_retries})"
                    )
                    response.release()  # Clean up connection before retry
                    await self._wait(retries, retry_config)
                    retries += 1
                    continue

                return response

            except (
                TimeoutError,
                HttpClientError,
                ClientError,
                asyncio.TimeoutError,
            ) as e:
                # Catch both custom exceptions and underlying aiohttp/asyncio errors.

                if retries >= retry_config.max_retries:
                    # If retries are disabled or we haven't retried yet,
                    # raise original exception
                    if retries == 0:
                        raise e
                    raise MaxRetriesExceededError(
                        f"Max retries exceeded for {context.url} "
                        f"due to {type(e).__name__}"
                    ) from e

                logger.warning(
                    f"Request failed ({type(e).__name__}: {e}), retrying "
                    f"({retries + 1}/{retry_config.max_retries})..."
                )
                await self._wait(retries, retry_config)
                retries += 1

    async def _wait(self, retries: int, config: RetryConfig) -> None:
        """Calculate and wait for the backoff duration."""
        delay = min(
            config.base_delay * (config.backoff_factor**retries), config.max_delay
        )
        await asyncio.sleep(delay)
