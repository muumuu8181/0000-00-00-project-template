import re
from typing import Any, Dict, List, Optional, Tuple

from src.models import Intent


class RegexMatcher:
    """Matches text against predefined regex patterns to extract intents."""

    def __init__(self) -> None:
        self.patterns: List[Tuple[str, str]] = [
            (r"what used the most power (today|yesterday|this week)", "PowerUsage"),
            (r"remind me when the laundry finishes", "LaundryReminder"),
        ]

    def match(self, text: str) -> Optional[Intent]:
        """Attempts to match text against patterns."""
        for pattern, intent_name in self.patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                slots: Dict[str, Any] = {}
                # Capture groups for PowerUsage
                if intent_name == "PowerUsage":
                    slots["timeframe"] = match.group(1).lower()

                return Intent(name=intent_name, slots=slots, confidence=1.0)
        return None
