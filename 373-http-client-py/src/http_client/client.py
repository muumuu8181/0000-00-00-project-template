"""
Main HTTP Client implementation.
"""

import asyncio
import logging
from types import TracebackType
from typing import Any

import aiohttp
from aiohttp import ClientError, ClientSession

from .circuit_breaker import CircuitBreaker
from .exceptions import (
    CircuitBreakerOpenError,
    HttpClientError,
    RequestError,
    TimeoutError,
)
from .middleware import (
    LoggingMiddleware,
    Middleware,
    NextMiddleware,
    RequestContext,
    RetryMiddleware,
)
from .types import CircuitBreakerConfig, RequestConfig

logger = logging.getLogger(__name__)


class AsyncHttpClient:
    """
    Async HTTP Client with middleware, circuit breaker, and retry support.
    """

    def __init__(
        self,
        base_url: str | None = None,
        session: ClientSession | None = None,
        config: RequestConfig | None = None,
        circuit_breaker_config: CircuitBreakerConfig | None = None,
        middlewares: list[Middleware] | None = None,
    ) -> None:
        """
        Initialize the HTTP client.

        Args:
            base_url: Base URL for requests.
            session: Optional existing aiohttp ClientSession.
            config: Default request configuration.
            circuit_breaker_config: Configuration for the circuit breaker.
            middlewares: List of middleware to apply.
        """
        self.base_url = base_url
        self._session = session or ClientSession(base_url=base_url)
        self._close_session = session is None  # Only close if we created it

        self.config = config or RequestConfig()

        cb_config = circuit_breaker_config or CircuitBreakerConfig()
        # Initialize Circuit Breaker
        self._circuit_breaker = CircuitBreaker(cb_config)

        # Default middlewares if None provided
        if middlewares is None:
            self.middlewares: list[Middleware] = [
                LoggingMiddleware(),
                RetryMiddleware(),
            ]
        else:
            self.middlewares = middlewares

    async def __aenter__(self) -> "AsyncHttpClient":
        return self

    async def __aexit__(
        self,
        exc_type: type[BaseException] | None,
        exc_val: BaseException | None,
        exc_tb: TracebackType | None,
    ) -> None:
        await self.close()

    async def close(self) -> None:
        """Close the underlying session."""
        if self._close_session and not self._session.closed:
            await self._session.close()

    async def request(
        self,
        method: str,
        url: str,
        *,
        config: RequestConfig | None = None,
        **kwargs: Any,
    ) -> aiohttp.ClientResponse:
        """
        Perform an HTTP request.

        Args:
            method: HTTP method (GET, POST, etc.)
            url: Request URL.
            config: Request-specific configuration. Overrides defaults.
            **kwargs: Arguments passed to aiohttp.request.

        Returns:
            aiohttp.ClientResponse: The response object.

        Raises:
            HttpClientError: For client-specific errors.
            RequestError: For network errors.
            TimeoutError: For timeouts.
            CircuitBreakerOpenError: If the circuit is open.
        """
        # Merge configuration
        # For simplicity, we use the provided config or the default.
        request_config = config or self.config

        # Prepare context
        # We inject request_config into kwargs so middlewares can see it
        kwargs["request_config"] = request_config

        # Also handle timeout from config if not explicitly passed in kwargs
        if "timeout" not in kwargs and request_config.timeout is not None:
            kwargs["timeout"] = aiohttp.ClientTimeout(total=request_config.timeout)

        context = RequestContext(method=method, url=url, kwargs=kwargs)

        # Build middleware chain
        async def core_handler(ctx: RequestContext) -> aiohttp.ClientResponse:
            return await self._execute_request(ctx)

        # Construct the chain wrapper
        handler: NextMiddleware = core_handler

        # We iterate in reverse to build the onion
        for middleware in reversed(self.middlewares):
            # Capture current middleware and current handler in closure
            def make_handler(m: Middleware, next_h: NextMiddleware) -> NextMiddleware:
                async def wrapped(ctx: RequestContext) -> aiohttp.ClientResponse:
                    return await m(ctx, next_h)

                return wrapped

            handler = make_handler(middleware, handler)

        return await handler(context)

    async def _execute_request(self, context: RequestContext) -> aiohttp.ClientResponse:
        """Execute the actual request with Circuit Breaker protection."""
        # Check Circuit Breaker
        try:
            self._circuit_breaker.allow_request()
        except CircuitBreakerOpenError:
            # Re-raise as is
            raise

        try:
            # Extract args for aiohttp
            # We must remove 'request_config' from kwargs as aiohttp doesn't know it
            request_kwargs = context.kwargs.copy()
            request_kwargs.pop("request_config", None)

            response = await self._session.request(
                context.method, context.url, **request_kwargs
            )

            # Circuit Breaker usually tracks NETWORK failures or 5xx.
            # We treat 5xx as failure for Circuit Breaker.
            # The Middleware (Retry) handles 5xx retries.

            if response.status >= 500:  # noqa: PLR2004
                self._circuit_breaker.record_failure()
            else:
                self._circuit_breaker.record_success()

            return response

        except (ClientError, asyncio.TimeoutError) as e:
            self._circuit_breaker.record_failure()

            if isinstance(e, asyncio.TimeoutError):
                raise TimeoutError(f"Request timed out: {context.url}") from e
            elif isinstance(e, ClientError):
                raise RequestError(f"Request failed: {e}") from e
            raise HttpClientError(f"Unknown error: {e}") from e

    # Convenience methods

    async def get(
        self, url: str, *, config: RequestConfig | None = None, **kwargs: Any
    ) -> aiohttp.ClientResponse:
        return await self.request("GET", url, config=config, **kwargs)

    async def post(
        self, url: str, *, config: RequestConfig | None = None, **kwargs: Any
    ) -> aiohttp.ClientResponse:
        return await self.request("POST", url, config=config, **kwargs)

    async def put(
        self, url: str, *, config: RequestConfig | None = None, **kwargs: Any
    ) -> aiohttp.ClientResponse:
        return await self.request("PUT", url, config=config, **kwargs)

    async def delete(
        self, url: str, *, config: RequestConfig | None = None, **kwargs: Any
    ) -> aiohttp.ClientResponse:
        return await self.request("DELETE", url, config=config, **kwargs)

    async def patch(
        self, url: str, *, config: RequestConfig | None = None, **kwargs: Any
    ) -> aiohttp.ClientResponse:
        return await self.request("PATCH", url, config=config, **kwargs)

    async def head(
        self, url: str, *, config: RequestConfig | None = None, **kwargs: Any
    ) -> aiohttp.ClientResponse:
        return await self.request("HEAD", url, config=config, **kwargs)

    async def options(
        self, url: str, *, config: RequestConfig | None = None, **kwargs: Any
    ) -> aiohttp.ClientResponse:
        return await self.request("OPTIONS", url, config=config, **kwargs)
