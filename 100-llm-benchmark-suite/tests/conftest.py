import pytest

from src.models import BenchmarkTask, ModelConfig, ScoringMethod


@pytest.fixture
def exact_match_task() -> BenchmarkTask:
    return BenchmarkTask(
        id="test_1",
        prompt="Say Hello",
        expected_output="Hello",
        scoring_method=ScoringMethod.EXACT,
    )


@pytest.fixture
def contains_task() -> BenchmarkTask:
    return BenchmarkTask(
        id="test_2",
        prompt="Tell me a joke about cats",
        expected_output="cat",
        scoring_method=ScoringMethod.CONTAINS,
    )


@pytest.fixture
def regex_task() -> BenchmarkTask:
    return BenchmarkTask(
        id="test_3",
        prompt="Give me an email",
        expected_output="email",
        regex_pattern=r"[\w\.-]+@[\w\.-]+",
        scoring_method=ScoringMethod.REGEX,
    )


@pytest.fixture
def openai_config() -> ModelConfig:
    return ModelConfig(
        provider="openai", model_name="gpt-4o-mini", api_key="sk-test", temperature=0.0
    )


@pytest.fixture
def anthropic_config() -> ModelConfig:
    return ModelConfig(
        provider="anthropic",
        model_name="claude-3-haiku",
        api_key="sk-ant-test",
        temperature=0.0,
    )


@pytest.fixture
def gemini_config() -> ModelConfig:
    return ModelConfig(
        provider="gemini",
        model_name="gemini-1.5-flash",
        api_key="AIza-test",
        temperature=0.0,
    )
