import os
from abc import ABC, abstractmethod
from typing import Optional

from ..models import LLMResponse


class LLMProvider(ABC):
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv(self.env_var_name)
        if not self.api_key:
            # We don't raise immediately, as we might want to skip
            # providers without keys
            pass

    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Name of the provider (e.g., 'OpenAI')."""
        pass

    @property
    @abstractmethod
    def env_var_name(self) -> str:
        """Name of the environment variable for the API key."""
        pass

    @abstractmethod
    async def generate(self, prompt: str) -> LLMResponse:
        """Generate a response for the given prompt."""
        pass
