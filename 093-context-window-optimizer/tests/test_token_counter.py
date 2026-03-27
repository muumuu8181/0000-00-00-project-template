from pytest_mock import MockerFixture

from src.token_counter import TokenCounter


def test_count_tokens_empty() -> None:
    counter = TokenCounter()
    assert counter.count_tokens("") == 0


def test_count_tokens_simple() -> None:
    counter = TokenCounter()
    text = "Hello, world!"
    # 'Hello, world!' is 4 tokens in cl100k_base
    assert counter.count_tokens(text) == 4


def test_count_tokens_japanese() -> None:
    counter = TokenCounter()
    text = "こんにちは"
    assert counter.count_tokens(text) > 0


def test_count_tokens_model_fallback(mocker: MockerFixture) -> None:
    # Mock encoding_for_model to raise KeyError
    mocker.patch("tiktoken.encoding_for_model", side_effect=KeyError)

    counter = TokenCounter(model_name="unknown-model")
    assert counter.encoding.name == "cl100k_base"
