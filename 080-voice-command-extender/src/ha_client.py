import os
from typing import Any, Dict, Optional, cast

import requests


class HomeAssistantClient:
    def __init__(self, url: Optional[str] = None, token: Optional[str] = None) -> None:
        self.url = url or os.getenv("HA_URL")
        self.token = token or os.getenv("HA_TOKEN")

        if self.url and self.url.endswith("/"):
             self.url = self.url[:-1]

    def get_headers(self) -> Dict[str, str]:
        return {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json",
        }

    def get_state(self, entity_id: str) -> Optional[Dict[str, Any]]:
        if not self.url or not self.token:
            return None

        try:
            response = requests.get(
                f"{self.url}/api/states/{entity_id}",
                headers=self.get_headers(),
                timeout=5
            )
            response.raise_for_status()
            return cast(Dict[str, Any], response.json())
        except requests.RequestException:
            return None

    def post_service(self, domain: str, service: str, data: Dict[str, Any]) -> bool:
        if not self.url or not self.token:
            return False

        try:
            response = requests.post(
                f"{self.url}/api/services/{domain}/{service}",
                json=data,
                headers=self.get_headers(),
                timeout=5
            )
            response.raise_for_status()
            return True
        except requests.RequestException:
            return False
