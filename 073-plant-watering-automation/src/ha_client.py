import aiohttp
import logging
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)


class HomeAssistantClient:
    def __init__(self, base_url: str, token: str):
        self.base_url = base_url.rstrip("/")
        self.headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        }

    async def get_state(self, entity_id: str) -> Dict[str, Any]:
        """Fetch the state of an entity."""
        url = f"{self.base_url}/api/states/{entity_id}"
        async with aiohttp.ClientSession() as session:
            try:
                async with session.get(url, headers=self.headers) as response:
                    if response.status == 200:
                        return await response.json()
                    else:
                        logger.error(
                            f"Failed to get state for {entity_id}: {response.status}"
                        )
                        return {}
            except Exception as e:
                logger.error(f"Error fetching state for {entity_id}: {e}")
                return {}

    async def call_service(
        self, domain: str, service: str, service_data: Optional[Dict[str, Any]] = None
    ) -> bool:
        """Call a service in Home Assistant."""
        url = f"{self.base_url}/api/services/{domain}/{service}"
        payload = service_data or {}

        async with aiohttp.ClientSession() as session:
            try:
                async with session.post(
                    url, headers=self.headers, json=payload
                ) as response:
                    if response.status == 200:
                        logger.info(f"Service call {domain}.{service} successful.")
                        return True
                    else:
                        logger.error(
                            f"Failed to call service {domain}.{service}: {response.status}"
                        )
                        return False
            except Exception as e:
                logger.error(f"Error calling service {domain}.{service}: {e}")
                return False
