from src.consensus import analyze_consensus, calculate_similarity
from src.models import LLMResponse


def test_calculate_similarity():
    assert calculate_similarity("hello world", "hello world") == 1.0
    assert calculate_similarity("hello world", "world hello") < 1.0
    assert calculate_similarity("abc", "xyz") == 0.0


def test_consensus_perfect_agreement():
    responses = [
        LLMResponse("model1", "The capital of France is Paris.", 0.1, 0.0),
        LLMResponse("model2", "The capital of France is Paris.", 0.1, 0.0),
        LLMResponse("model3", "The capital of France is Paris.", 0.1, 0.0),
    ]
    result = analyze_consensus(responses)
    assert len(result.groups) == 1
    assert result.groups[0].size == 3
    assert len(result.errors) == 0


def test_consensus_no_agreement():
    responses = [
        LLMResponse("model1", "A", 0.1, 0.0),
        LLMResponse("model2", "B", 0.1, 0.0),
        LLMResponse("model3", "C", 0.1, 0.0),
    ]
    result = analyze_consensus(responses)
    assert len(result.groups) == 3
    for group in result.groups:
        assert group.size == 1


def test_consensus_mixed_agreement():
    responses = [
        LLMResponse("model1", "The answer is 42.", 0.1, 0.0),
        LLMResponse("model2", "The answer is 42.", 0.1, 0.0),
        LLMResponse("model3", "I do not know.", 0.1, 0.0),
    ]
    result = analyze_consensus(responses)
    assert len(result.groups) == 2
    # Group 1 should be the larger one
    assert result.groups[0].size == 2
    assert "model1" in result.groups[0].models
    assert "model2" in result.groups[0].models

    assert result.groups[1].size == 1
    assert "model3" in result.groups[1].models


def test_consensus_with_errors():
    responses = [
        LLMResponse("model1", "OK", 0.1, 0.0),
        LLMResponse("model2", "", 0.0, 0.0, error="API Error"),
    ]
    result = analyze_consensus(responses)
    assert len(result.groups) == 1
    assert result.groups[0].size == 1
    assert len(result.errors) == 1
    assert result.errors[0].model_name == "model2"


def test_consensus_empty():
    result = analyze_consensus([])
    assert len(result.groups) == 0
    assert len(result.errors) == 0
