from dataclasses import dataclass, field
from difflib import SequenceMatcher
from typing import List

from .models import LLMResponse


@dataclass
class ConsensusGroup:
    representative_text: str
    responses: List[LLMResponse] = field(default_factory=list)

    @property
    def size(self) -> int:
        return len(self.responses)

    @property
    def models(self) -> List[str]:
        return [r.model_name for r in self.responses]


@dataclass
class ConsensusResult:
    groups: List[ConsensusGroup] = field(default_factory=list)
    errors: List[LLMResponse] = field(default_factory=list)


def calculate_similarity(text1: str, text2: str) -> float:
    """Calculates similarity ratio between two texts."""
    return SequenceMatcher(None, text1, text2).ratio()


def analyze_consensus(
    responses: List[LLMResponse], threshold: float = 0.8
) -> ConsensusResult:
    """
    Groups responses based on similarity.
    """
    valid_responses = [r for r in responses if not r.error]
    error_responses = [r for r in responses if r.error]

    groups: List[ConsensusGroup] = []

    for resp in valid_responses:
        matched = False
        for group in groups:
            # Compare with the representative (first added) response of the group
            similarity = calculate_similarity(group.representative_text, resp.text)
            if similarity >= threshold:
                group.responses.append(resp)
                matched = True
                break

        if not matched:
            new_group = ConsensusGroup(representative_text=resp.text, responses=[resp])
            groups.append(new_group)

    # Sort groups by size (descending)
    groups.sort(key=lambda g: g.size, reverse=True)

    return ConsensusResult(groups=groups, errors=error_responses)
