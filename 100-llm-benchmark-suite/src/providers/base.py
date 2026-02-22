from abc import ABC, abstractmethod

from ..models import ModelConfig


class LLMProvider(ABC):
    """
    Abstract base class for LLM providers.
    """

    @abstractmethod
    async def generate(self, prompt: str, config: ModelConfig) -> tuple[str, int, int]:
        """
        Generates text based on the prompt.

        Args:
            prompt: The input text.
            config: Configuration for the model generation.

        Returns:
            A tuple containing:
            - The generated text (str).
            - The input token count (int).
            - The output token count (int).
        """
        pass
