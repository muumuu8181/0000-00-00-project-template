from abc import ABC, abstractmethod
from .models import Intent, IntentType


class LLMClient(ABC):
    """Abstract base class for LLM clients."""

    @abstractmethod
    def process(self, text: str) -> Intent:
        """Process the text and return an Intent."""
        pass


class MockLLMClient(LLMClient):
    """
    A mock LLM client for testing and fallback scenarios without API keys.
    """

    def process(self, text: str) -> Intent:
        """
        Simulates LLM processing.
        Returns a structured Intent based on keywords, or UNKNOWN.
        """
        text_lower = text.lower().strip()

        # Simulate handling a complex query that Regex missed
        # e.g. "Tell me about energy consumption last month"
        if "energy" in text_lower and "last month" in text_lower:
            return Intent(
                intent_type=IntentType.CHECK_POWER_USAGE,
                confidence=0.85,
                parameters={"timeframe": "last_month", "metric": "energy"},
                description="LLM inferred power usage query",
            )

        # Fallback
        return Intent(
            intent_type=IntentType.UNKNOWN,
            confidence=0.1,
            parameters={},
            description="LLM could not confidently classify the intent",
        )
