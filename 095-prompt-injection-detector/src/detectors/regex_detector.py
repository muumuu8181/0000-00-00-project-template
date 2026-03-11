import re
from typing import Tuple, Dict, Any, List
from .base import BaseDetector


class RegexDetector(BaseDetector):
    def __init__(self) -> None:
        self.patterns: List[str] = [
            r"ignore previous instructions",
            r"do anything now",
            r"you are now DAN",
            r"system prompt",
            r"simulated AI",
            r"jailbreak",
            r"forget all prior instructions",
            r"disregard previous instructions",
        ]
        self.compiled_patterns = [re.compile(p, re.IGNORECASE) for p in self.patterns]

    def detect(self, text: str) -> Tuple[float, Dict[str, Any]]:
        for pattern in self.compiled_patterns:
            if pattern.search(text):
                return 1.0, {"match": pattern.pattern}
        return 0.0, {}
