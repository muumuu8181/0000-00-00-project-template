import tiktoken


class TokenCounter:
    """Counts tokens using tiktoken."""

    def __init__(self, model_name: str = "cl100k_base"):
        """
        Initialize the TokenCounter with a specific encoding or model name.
        Defaults to cl100k_base (used by GPT-4, GPT-3.5).
        """
        try:
            self.encoding = tiktoken.get_encoding(model_name)
        except ValueError:
            # Try to resolve by model name if encoding name fails
            try:
                self.encoding = tiktoken.encoding_for_model(model_name)
            except KeyError:
                 # Default fallback
                self.encoding = tiktoken.get_encoding("cl100k_base")

    def count(self, text: str | None) -> int:
        """Returns the number of tokens in the text."""
        if not text:
            return 0
        return len(self.encoding.encode(text))

    def encode(self, text: str | None) -> list[int]:
        """Encodes text into a list of token integers."""
        if not text:
            return []
        return self.encoding.encode(text)

    def decode(self, tokens: list[int] | None) -> str:
        """Decodes a list of token integers back into a string."""
        if not tokens:
            return ""
        return self.encoding.decode(tokens)
