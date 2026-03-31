from src.counter import TokenCounter


def test_token_counter_init_default() -> None:
    counter = TokenCounter()
    assert counter.encoding.name == "cl100k_base"

def test_token_counter_init_invalid_fallback() -> None:
    counter = TokenCounter("invalid_model_name_12345")
    # Fallback to cl100k_base
    assert counter.encoding.name == "cl100k_base"

def test_token_counter_init_valid_model() -> None:
    # gpt-4 uses cl100k_base
    counter = TokenCounter("gpt-4")
    assert counter.encoding.name == "cl100k_base"

def test_count_empty() -> None:
    counter = TokenCounter()
    assert counter.count("") == 0
    assert counter.count(None) == 0

def test_count_simple() -> None:
    counter = TokenCounter()
    text = "Hello world"
    # "Hello" is 1 token, " world" is 1 token -> 2 tokens
    assert counter.count(text) == 2

def test_encode_decode_roundtrip() -> None:
    counter = TokenCounter()
    text = "Hello world! This is a test."
    tokens = counter.encode(text)
    decoded = counter.decode(tokens)
    assert decoded == text

def test_encode_empty() -> None:
    counter = TokenCounter()
    assert counter.encode("") == []
    assert counter.encode(None) == []

def test_decode_empty() -> None:
    counter = TokenCounter()
    assert counter.decode([]) == ""
    assert counter.decode(None) == ""
