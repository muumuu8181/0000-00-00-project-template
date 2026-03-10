"""
Module for calculating Shannon entropy of strings.
Used to detect high-entropy strings which might be secrets.
"""

import math


def calculate_shannon_entropy(data: str) -> float:
    """
    Calculate the Shannon entropy of a string.

    Args:
        data: The input string.

    Returns:
        The Shannon entropy as a float.
    """
    if not data:
        return 0.0

    entropy = 0.0
    length = len(data)

    # Count occurrences of each character
    counts: dict[str, int] = {}
    for char in data:
        counts[char] = counts.get(char, 0) + 1

    # Calculate entropy
    for count in counts.values():
        probability = count / length
        entropy -= probability * math.log2(probability)

    return entropy
