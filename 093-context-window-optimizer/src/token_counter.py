import tiktoken


class TokenCounter:
    """Counts tokens for a given text using tiktoken."""

    def __init__(self, model_name: str = "gpt-4") -> None:
        """
        Initialize the TokenCounter with a specific model encoding.

        Args:
            model_name (str): The name of the model to use for encoding.
                              Defaults to "gpt-4".
        """
        try:
            self.encoding = tiktoken.encoding_for_model(model_name)
        except KeyError:
            # Fallback to cl100k_base if model is not found
            self.encoding = tiktoken.get_encoding("cl100k_base")

    def count_tokens(self, text: str) -> int:
        """
        Count the number of tokens in the given text.

        Args:
            text (str): The input text to count tokens for.

        Returns:
            int: The number of tokens.
        """
        if not text:
            return 0
        return len(self.encoding.encode(text))
