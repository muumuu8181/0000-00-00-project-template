import time

import httpx

from .models import APIRequest, APIResponse


class HTTPClientError(Exception):
    """Base exception for HTTP client errors."""

    pass


class HTTPClient:
    def __init__(self, timeout: float = 30.0):
        self.timeout = timeout

    async def send(self, request: APIRequest) -> APIResponse:
        """
        Sends an HTTP request and returns a structured response.

        Args:
            request: The APIRequest object containing request details.

        Returns:
            APIResponse: The structured response.

        Raises:
            HTTPClientError: If the request fails (network error, timeout, etc.).
        """
        async with httpx.AsyncClient(
            timeout=self.timeout, follow_redirects=True
        ) as client:
            start_time = time.perf_counter()
            try:
                # httpx.request handles method, url, headers, content, params
                # We need to ensure headers are a dict, body is string or bytes

                response = await client.request(
                    method=request.method,
                    url=request.url,
                    headers=request.headers,
                    content=request.body,
                    params=request.params,
                )

                elapsed = time.perf_counter() - start_time

                return APIResponse(
                    status_code=response.status_code,
                    headers=dict(response.headers),
                    body=response.text,
                    elapsed_time=elapsed,
                    url=str(response.url),
                    method=request.method,
                )

            except httpx.TimeoutException as e:
                raise HTTPClientError(f"Request timed out: {e}") from e
            except httpx.RequestError as e:
                raise HTTPClientError(f"Network error occurred: {e}") from e
            except Exception as e:
                raise HTTPClientError(f"An unexpected error occurred: {e}") from e
