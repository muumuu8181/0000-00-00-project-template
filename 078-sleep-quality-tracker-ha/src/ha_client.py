from typing import Any, Dict

import aiohttp


class HomeAssistantClient:
    def __init__(self, base_url: str, token: str):
        self.base_url = base_url.rstrip("/")
        self.token = token
        self.headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json",
        }

    async def call_service(
        self, domain: str, service: str, service_data: Dict[str, Any]
    ) -> None:
        url = f"{self.base_url}/api/services/{domain}/{service}"
        async with aiohttp.ClientSession(headers=self.headers) as session:
            try:
                async with session.post(url, json=service_data) as response:
                    response.raise_for_status()
            except aiohttp.ClientResponseError as e:
                # Log or re-raise with more context
                raise Exception(
                    f"Failed to call service {domain}.{service}: "
                    f"{e.status} {e.message}"
                ) from e
            except aiohttp.ClientError as e:
                raise Exception(
                    f"Connection error calling {domain}.{service}: {e}"
                ) from e

    async def check_api(self) -> bool:
        """Verifies connection to HA API."""
        url = f"{self.base_url}/api/"
        async with aiohttp.ClientSession(headers=self.headers) as session:
            try:
                async with session.get(url) as response:
                    return response.status == 200
            except Exception:
                return False
