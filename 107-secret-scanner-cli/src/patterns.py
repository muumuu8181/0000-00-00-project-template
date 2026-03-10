"""
Regex patterns for detecting secrets.
"""

import re
from dataclasses import dataclass
from re import Pattern


@dataclass
class SecretPattern:
    """Represents a regex pattern for detecting secrets."""

    name: str
    pattern: str
    description: str


# Common secret patterns
PATTERNS: list[SecretPattern] = [
    SecretPattern(
        name="AWS Access Key ID",
        pattern=r"(?:A3T[A-Z0-9]|AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16}",
        description="AWS Access Key ID (standard or temporary credentials)",
    ),
    SecretPattern(
        name="AWS Secret Access Key",
        # Case insensitive "aws", allow up to 50 chars gap (e.g. variable assignment)
        pattern=r"(?i:aws)(?:.{0,50})?['\"][0-9a-zA-Z\/+]{40}['\"]",
        description="Potential AWS Secret Access Key",
    ),
    SecretPattern(
        name="GitHub Personal Access Token",
        pattern=r"ghp_[a-zA-Z0-9]{36}",
        description="GitHub Personal Access Token (classic)",
    ),
    SecretPattern(
        name="Slack Bot Token",
        pattern=r"xoxb-[0-9]{10,12}-[0-9]{10,12}-[a-zA-Z0-9]{24}",
        description="Slack Bot Token",
    ),
    SecretPattern(
        name="Private Key Header",
        pattern=(
            r"-----BEGIN (?:(?:EC|PGP|DSA|RSA|OPENSSH) )?PRIVATE KEY(?: BLOCK)?-----"
        ),
        description="Private Key file header",
    ),
    SecretPattern(
        name="Generic API Key",
        # Case insensitive keys, value in quotes. Group 1 is the value.
        pattern=r"(?i:api_key|apikey|access_token|auth_token|secret_key|client_secret)\s*[:=]\s*['\"]([a-zA-Z0-9_\-]{32,})['\"]",
        description="Generic API Key assignment (high-entropy candidate)",
    ),
]


def compile_patterns() -> list[tuple[str, Pattern[str]]]:
    """Compile all patterns for efficient matching."""
    compiled = []
    for p in PATTERNS:
        try:
            compiled.append((p.name, re.compile(p.pattern)))
        except re.error as e:
            print(f"Error compiling pattern {p.name}: {e}")
    return compiled
