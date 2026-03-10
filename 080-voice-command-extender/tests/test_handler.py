from src.models import IntentType


def test_handler_regex_priority(handler):
    """Test that regex matches are prioritized."""
    text = "What used the most power today?"
    result = handler.process_command(text)

    assert result.source == "regex"
    assert result.intent.intent_type == IntentType.CHECK_POWER_USAGE


def test_handler_llm_fallback(handler):
    """Test that non-regex queries fall back to LLM."""
    # This specific phrase is hardcoded in MockLLMClient to return CHECK_POWER_USAGE
    text = "Tell me about energy consumption last month"
    result = handler.process_command(text)

    assert result.source == "llm"
    assert result.intent.intent_type == IntentType.CHECK_POWER_USAGE
    assert result.intent.parameters["timeframe"] == "last_month"


def test_handler_unknown(handler):
    """Test that truly unknown queries return UNKNOWN intent from LLM."""
    text = "Klaatu barada nikto"
    result = handler.process_command(text)

    assert result.source == "llm"
    assert result.intent.intent_type == IntentType.UNKNOWN
