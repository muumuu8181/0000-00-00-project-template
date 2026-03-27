from typing import Dict, Tuple

# Price per 1k tokens (Input, Output)
PRICES: Dict[str, Tuple[float, float]] = {
    # OpenAI
    "gpt-4": (0.03, 0.06),
    "gpt-4-32k": (0.06, 0.12),
    "gpt-4-turbo": (0.01, 0.03),
    "gpt-4-turbo-preview": (0.01, 0.03),
    "gpt-4o": (0.005, 0.015),
    "gpt-4o-mini": (0.00015, 0.0006),
    "gpt-3.5-turbo": (0.0005, 0.0015),
    "gpt-3.5-turbo-16k": (0.003, 0.004),
    # Anthropic
    "claude-3-opus-20240229": (0.015, 0.075),
    "claude-3-sonnet-20240229": (0.003, 0.015),
    "claude-3-haiku-20240307": (0.00025, 0.00125),
    # Generic / Fallback
    "default": (0.0, 0.0),
}


def get_model_price(model_name: str) -> Tuple[float, float]:
    """Returns (input_price, output_price) per 1k tokens."""
    # Handle partial matches like "gpt-4-0613" -> "gpt-4"
    # For now, exact match or fallback.
    # Maybe specialized logic for prefixes.

    if model_name in PRICES:
        return PRICES[model_name]

    # Heuristic for suffixed models
    for key in PRICES:
        if model_name.startswith(key):
            return PRICES[key]

    return PRICES["default"]


def calculate_cost(model: str, input_tokens: int, output_tokens: int) -> float:
    input_price, output_price = get_model_price(model)
    cost = (input_tokens / 1000.0) * input_price + (
        output_tokens / 1000.0
    ) * output_price
    return cost
