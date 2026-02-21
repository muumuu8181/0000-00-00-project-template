import re
from typing import Optional, List, Pattern, Tuple, Any, Dict
from .models import Intent, IntentType


class RegexEngine:
    """
    A simple regex-based intent recognition engine.
    """

    def __init__(self) -> None:
        self.patterns: List[Tuple[Pattern[str], IntentType, Dict[str, Any]]] = [
            (
                re.compile(
                    r"what used the most power (today|yesterday|this week)",
                    re.IGNORECASE,
                ),
                IntentType.CHECK_POWER_USAGE,
                {"sort": "desc", "metric": "power"},
            ),
            (
                re.compile(r"remind me when (the )?(.*) finishes", re.IGNORECASE),
                IntentType.SET_REMINDER,
                {},
            ),
        ]

    def match(self, text: str) -> Optional[Intent]:
        """
        Attempts to match the input text against known regex patterns.
        """
        text = text.strip()

        for pattern, intent_type, default_params in self.patterns:
            match = pattern.search(text)
            if match:
                parameters = default_params.copy()

                # Extract capture groups if needed
                if intent_type == IntentType.CHECK_POWER_USAGE:
                    parameters["timeframe"] = match.group(1).lower()
                elif intent_type == IntentType.SET_REMINDER:
                    parameters["device"] = match.group(2).strip()
                    parameters["condition"] = "finishes"

                return Intent(
                    intent_type=intent_type,
                    confidence=1.0,
                    parameters=parameters,
                    description=f"Matched regex: {pattern.pattern}",
                )

        return None
