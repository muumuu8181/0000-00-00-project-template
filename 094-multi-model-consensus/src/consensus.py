import difflib
from dataclasses import dataclass
from typing import Dict, List

from .models import LLMResponse


@dataclass
class ConsensusResult:
    responses: List[LLMResponse]
    similarity_scores: Dict[str, float]  # provider -> avg similarity to others
    total_cost: float
    avg_latency: float
    consensus_provider: str  # The one with highest avg similarity


def analyze_consensus(responses: List[LLMResponse]) -> ConsensusResult:
    """
    Analyze a list of LLM responses to determine consensus, calculate stats, etc.
    """
    valid_responses = [r for r in responses if not r.error and r.content]

    scores = {}
    if len(valid_responses) > 1:
        for r1 in valid_responses:
            total_sim = 0.0
            count = 0
            for r2 in valid_responses:
                if r1 is r2:
                    continue
                # rapid fuzz or difflib. ratio() returns 0.0 to 1.0
                sim = difflib.SequenceMatcher(None, r1.content, r2.content).ratio()
                total_sim += sim
                count += 1

            scores[r1.provider] = total_sim / count if count > 0 else 0.0
    elif len(valid_responses) == 1:
        scores[valid_responses[0].provider] = 1.0

    # Stats (include errors in latency/cost counts if incurred)
    total_cost = sum(r.cost for r in responses)
    avg_latency = (
        sum(r.latency for r in responses) / len(responses) if responses else 0.0
    )

    best_provider = max(scores, key=scores.__getitem__) if scores else "None"

    return ConsensusResult(
        responses=responses,
        similarity_scores=scores,
        total_cost=total_cost,
        avg_latency=avg_latency,
        consensus_provider=best_provider,
    )
