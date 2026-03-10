from typing import List

from .core import myers_diff
from .models import EditOp


def diff_lines(text1: str, text2: str) -> List[EditOp[str]]:
    """
    Computes the line-level differences between two texts.

    Args:
        text1: The original text.
        text2: The new text.

    Returns:
        A list of EditOp objects representing the line differences.
    """
    lines1 = text1.splitlines(keepends=True)
    lines2 = text2.splitlines(keepends=True)

    # If inputs are empty, handle gracefully
    if not lines1 and not lines2:
        return []

    return myers_diff(lines1, lines2)


def diff_chars(text1: str, text2: str) -> List[EditOp[str]]:
    """
    Computes the character-level differences between two texts.

    Args:
        text1: The original text.
        text2: The new text.

    Returns:
        A list of EditOp objects representing the character differences.
    """
    return myers_diff(list(text1), list(text2))
