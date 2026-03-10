import pytest
from src.nlp_engine import RegexEngine
from src.llm_client import MockLLMClient
from src.handler import VoiceCommandHandler


@pytest.fixture
def nlp_engine():
    return RegexEngine()


@pytest.fixture
def llm_client():
    return MockLLMClient()


@pytest.fixture
def handler(nlp_engine, llm_client):
    return VoiceCommandHandler(nlp_engine, llm_client)
