from src.consensus import analyze_consensus
from src.models import LLMResponse


def test_consensus_identical():
    r1 = LLMResponse("A", "Hello world", 1.0, 0.01)
    r2 = LLMResponse("B", "Hello world", 1.0, 0.01)
    r3 = LLMResponse("C", "Hello world", 1.0, 0.01)

    result = analyze_consensus([r1, r2, r3])

    # All identical -> score 1.0
    assert result.similarity_scores["A"] == 1.0
    assert result.similarity_scores["B"] == 1.0
    assert result.similarity_scores["C"] == 1.0
    assert result.consensus_provider in ["A", "B", "C"]


def test_consensus_outlier():
    r1 = LLMResponse("A", "The sky is blue.", 1.0, 0.01)
    r2 = LLMResponse("B", "The sky is blue.", 1.0, 0.01)
    r3 = LLMResponse("C", "The sky is green.", 1.0, 0.01)

    result = analyze_consensus([r1, r2, r3])

    # A and B are identical (sim=1.0).
    # A vs C: low sim. B vs C: low sim.
    # So A and B should have higher scores than C.

    score_a = result.similarity_scores["A"]
    score_b = result.similarity_scores["B"]
    score_c = result.similarity_scores["C"]

    assert score_a > score_c
    assert score_b > score_c
    assert result.consensus_provider in ["A", "B"]


def test_consensus_errors():
    r1 = LLMResponse("A", "Hello", 1.0, 0.01)
    r2 = LLMResponse("B", "", 0.0, 0.0, error="Fail")

    result = analyze_consensus([r1, r2])

    # Only 1 valid response.
    assert result.similarity_scores["A"] == 1.0
    assert "B" not in result.similarity_scores
    assert result.total_cost == 0.01
    assert result.consensus_provider == "A"
