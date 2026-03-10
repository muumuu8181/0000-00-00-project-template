from unittest.mock import MagicMock, patch

from src.nlp.llm_handler import LLMHandler
from src.nlp.regex_matcher import RegexMatcher


def test_regex_matcher_power_usage() -> None:
    matcher = RegexMatcher()
    intent = matcher.match("what used the most power today")
    assert intent is not None
    assert intent.name == "PowerUsage"
    assert intent.slots["timeframe"] == "today"


def test_regex_matcher_laundry_reminder() -> None:
    matcher = RegexMatcher()
    intent = matcher.match("remind me when the laundry finishes")
    assert intent is not None
    assert intent.name == "LaundryReminder"


def test_regex_matcher_no_match() -> None:
    matcher = RegexMatcher()
    intent = matcher.match("turn on the light")
    assert intent is None


def test_llm_handler_mock() -> None:
    with patch("src.nlp.llm_handler.OpenAI") as mock_openai:
        mock_instance = mock_openai.return_value
        mock_completion = MagicMock()
        mock_completion.choices[
            0
        ].message.content = (
            '{"intent": "PowerUsage", "slots": {"timeframe": "yesterday"}}'
        )
        mock_instance.chat.completions.create.return_value = mock_completion

        handler = LLMHandler(api_key="fake-key")
        intent = handler.process("what used the most power yesterday")

        assert intent is not None
        assert intent.name == "PowerUsage"
        assert intent.slots["timeframe"] == "yesterday"


def test_llm_handler_no_key() -> None:
    # Ensure environment variable doesn't interfere
    with patch.dict("os.environ", {}, clear=True):
        handler = LLMHandler(api_key=None)
        intent = handler.process("foo")
        assert intent is None
