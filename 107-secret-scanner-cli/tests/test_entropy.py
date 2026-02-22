"""
Tests for entropy calculation.
"""

import math

from src.entropy import calculate_shannon_entropy

MIN_RANDOM_ENTROPY = 4.0


def test_entropy_empty() -> None:
    assert calculate_shannon_entropy("") == 0.0


def test_entropy_low() -> None:
    # "aaaaa" has 0 entropy because p('a') = 1, log(1) = 0
    assert calculate_shannon_entropy("aaaaa") == 0.0


def test_entropy_high() -> None:
    # "abcde" has log2(5) entropy
    expected = -5 * (0.2 * math.log2(0.2))
    assert math.isclose(calculate_shannon_entropy("abcde"), expected)


def test_entropy_random() -> None:
    # A random 32-char string should have high entropy
    s = "7Fz9X2mQ1wE4rT5yU8iO0pA3sD6fG9hJ"
    entropy = calculate_shannon_entropy(s)
    assert entropy > MIN_RANDOM_ENTROPY
