import re
from typing import Any

from .models import ScoringMethod


def score_exact_match(expected: str, actual: str, **kwargs: Any) -> float:
    """
    Returns 1.0 if actual matches expected exactly (stripped), else 0.0.
    Case sensitivity can be controlled via kwargs.
    """
    case_sensitive = kwargs.get("case_sensitive", False)
    if not case_sensitive:
        return 1.0 if expected.strip().lower() == actual.strip().lower() else 0.0
    return 1.0 if expected.strip() == actual.strip() else 0.0


def score_regex_match(expected: str, actual: str, **kwargs: Any) -> float:
    """
    Returns 1.0 if actual matches the regex pattern in expected, else 0.0.
    """
    try:
        if re.search(expected, actual, re.MULTILINE | re.DOTALL):
            return 1.0
        return 0.0
    except re.error:
        return 0.0


def score_contains(expected: str, actual: str, **kwargs: Any) -> float:
    """
    Returns 1.0 if expected substring is in actual, else 0.0.
    """
    case_sensitive = kwargs.get("case_sensitive", False)
    if not case_sensitive:
        return 1.0 if expected.lower() in actual.lower() else 0.0
    return 1.0 if expected in actual else 0.0


def score_xml_tag_extraction(expected: str, actual: str, **kwargs: Any) -> float:
    """
    Extracts content from an XML tag specified in kwargs['tag_name']
    and compares it to expected.
    """
    tag_name = kwargs.get("tag_name", "answer")
    pattern = f"<{tag_name}>(.*?)</{tag_name}>"
    match = re.search(pattern, actual, re.DOTALL | re.IGNORECASE)

    if not match:
        return 0.0

    extracted_content = match.group(1).strip()

    # Compare extracted content with expected using default (exact match) logic
    # or passed logic. For simplicity, let's use exact match (case insensitive).
    return 1.0 if extracted_content.lower() == expected.strip().lower() else 0.0


def calculate_score(
    method: ScoringMethod, expected: str, actual: str, **kwargs: Any
) -> float:
    if method == ScoringMethod.EXACT_MATCH:
        return score_exact_match(expected, actual, **kwargs)
    elif method == ScoringMethod.REGEX_MATCH:
        return score_regex_match(expected, actual, **kwargs)
    elif method == ScoringMethod.CONTAINS:
        return score_contains(expected, actual, **kwargs)
    elif method == ScoringMethod.XML_TAG_EXTRACTION:
        return score_xml_tag_extraction(expected, actual, **kwargs)
    return 0.0
