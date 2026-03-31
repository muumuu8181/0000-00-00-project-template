import os
from typing import Optional

from anthropic import Anthropic, APIError

from .counter import TokenCounter


class ContextOptimizer:
    """Optimizes context by truncating or summarizing text."""

    def __init__(
        self,
        api_key: Optional[str] = None,
        model: str = "claude-3-haiku-20240307"
    ):
        """
        Initialize the optimizer.

        Args:
            api_key: Anthropic API Key. Defaults to env var ANTHROPIC_API_KEY.
            model: The model to use for summarization.
        """
        self.counter = TokenCounter()
        self.api_key = api_key or os.getenv("ANTHROPIC_API_KEY")
        self.model = model
        self.client: Optional[Anthropic] = None

        if self.api_key:
            self.client = Anthropic(api_key=self.api_key)

    def truncate(self, text: str, limit: int) -> str:
        """
        Truncates the text to the specified token limit.
        """
        tokens = self.counter.encode(text)
        if len(tokens) <= limit:
            return text
        return self.counter.decode(tokens[:limit])

    def summarize(self, text: str, limit: int) -> str:
        """
        Summarizes the text using Anthropic's API to fit within the limit.

        Raises:
            ValueError: If API key is missing.
            RuntimeError: If API call fails.
        """
        if not self.client:
            raise ValueError("ANTHROPIC_API_KEY is required for summarization.")

        current_tokens = self.counter.count(text)
        if current_tokens <= limit:
            return text

        try:
            # We ask Claude to summarize. Note: output tokens are limited by max_tokens.
            # We construct a prompt that explicitly asks for the constraint.
            response = self.client.messages.create(
                model=self.model,
                max_tokens=limit,
                messages=[
                    {
                        "role": "user",
                        "content": (
                            "Please summarize the following text. "
                            "The summary MUST be concise and fit within approximately "
                            f"{limit} tokens. Capture the most essential information."
                            f"\n\nText:\n{text}"
                        )
                    }
                ]
            )
            # Content is a list of blocks, usually text.
            if response.content and response.content[0].type == 'text':
                return response.content[0].text
            return ""

        except APIError as e:
            raise RuntimeError(f"Anthropic API error: {str(e)}") from e
