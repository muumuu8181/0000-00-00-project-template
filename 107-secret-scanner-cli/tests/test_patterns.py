"""
Tests for regex patterns.
"""

from src.patterns import compile_patterns


def test_aws_access_key() -> None:
    patterns = compile_patterns()
    pattern = next(p for n, p in patterns if n == "AWS Access Key ID")

    # Valid
    assert pattern.search("AKIAIOSFODNN7EXAMPLE")
    assert pattern.search("ASIAIOSFODNN7EXAMPLE")

    # Invalid
    assert not pattern.search("AKIAIOSFODNN7EXAMPL")  # Too short
    assert not pattern.search("BKIAIOSFODNN7EXAMPLE")  # Wrong prefix


def test_aws_secret_key() -> None:
    patterns = compile_patterns()
    pattern = next(p for n, p in patterns if n == "AWS Secret Access Key")

    # Valid
    assert pattern.search(
        "aws_secret_access_key = 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY'"
    )

    # Invalid
    assert not pattern.search("aws_secret_access_key = 'shorter'")


def test_generic_api_key() -> None:
    patterns = compile_patterns()
    pattern = next(p for n, p in patterns if n == "Generic API Key")

    # Valid
    match = pattern.search("api_key = '1234567890abcdef1234567890abcdef'")
    assert match
    # Group 1 should be the key
    assert match.group(1) == "1234567890abcdef1234567890abcdef"

    # Invalid (too short)
    assert not pattern.search("api_key = 'short'")
