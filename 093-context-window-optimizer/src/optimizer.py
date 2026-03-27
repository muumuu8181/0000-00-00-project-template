import os
from typing import Optional

from anthropic import Anthropic, AnthropicError

from .token_counter import TokenCounter


class ContextOptimizer:
    """Optimizes context by truncating or summarizing text to fit token limits."""

    def __init__(
        self,
        api_key: Optional[str] = None,
        model: str = "claude-3-haiku-20240307",
    ) -> None:
        """
        Initialize the ContextOptimizer.

        Args:
            api_key (Optional[str]): Anthropic API key.
                                     Defaults to env var ANTHROPIC_API_KEY.
            model (str): The Anthropic model to use for summarization.
                         Defaults to "claude-3-haiku-20240307".
        """
        self.api_key = api_key or os.getenv("ANTHROPIC_API_KEY")
        if self.api_key:
            self.client: Optional[Anthropic] = Anthropic(api_key=self.api_key)
        else:
            self.client = None
        self.model = model
        self.token_counter = TokenCounter()

    def truncate(self, text: str, limit: int) -> str:
        """
        Truncate the text to the specified token limit.

        Args:
            text (str): The text to truncate.
            limit (int): The maximum number of tokens allowed.

        Returns:
            str: The truncated text.
        """
        if not text:
            return ""

        tokens = self.token_counter.encoding.encode(text)
        if len(tokens) <= limit:
            return text

        truncated_tokens = tokens[:limit]
        return self.token_counter.encoding.decode(truncated_tokens)

    def summarize(self, text: str, limit: int) -> str:
        """
        Summarize the text to fit within the specified token limit using
        Anthropic's API.

        Args:
            text (str): The text to summarize.
            limit (int): The target token limit for the summary.

        Returns:
            str: The summarized text.

        Raises:
            ValueError: If the API key is missing.
            AnthropicError: If the API call fails.
        """
        if not text:
            return ""

        current_tokens = self.token_counter.count_tokens(text)
        if current_tokens <= limit:
            return text

        if not self.client:
            raise ValueError("Anthropic API key is required for summarization.")

        prompt = (
            f"Please summarize the following text to fit within approximately "
            f"{limit} tokens. Capture the essential information.\n\nText:\n{text}"
        )

        try:
            # We set max_tokens to limit to ensure strict adherence.
            # The prompt also asks to fit within limit.
            response = self.client.messages.create(
                model=self.model,
                max_tokens=limit,
                messages=[{"role": "user", "content": prompt}],
            )

            # Extract text from content blocks
            summary = "".join(
                block.text for block in response.content if hasattr(block, "text")
            )
            return summary

        except AnthropicError as e:
            # Re-raise or handle gracefully depending on requirements.
            # Here we re-raise to let the caller know.
            raise e
