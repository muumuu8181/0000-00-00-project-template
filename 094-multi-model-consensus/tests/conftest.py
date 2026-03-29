import pytest


@pytest.fixture(autouse=True)
def mock_env_vars(monkeypatch):
    """Set dummy API keys for all tests."""
    monkeypatch.setenv("OPENAI_API_KEY", "test-openai-key")
    monkeypatch.setenv("ANTHROPIC_API_KEY", "test-anthropic-key")
    monkeypatch.setenv("GEMINI_API_KEY", "test-gemini-key")
