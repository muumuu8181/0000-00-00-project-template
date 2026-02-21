import os
import pytest
from unittest.mock import MagicMock
from src.executor import execute_prompt


def test_execute_prompt_gpt(mocker: object) -> None:
    # Mock OpenAI
    mock_client = MagicMock()
    mock_completion = MagicMock()
    mock_completion.choices[0].message.content = "GPT response"
    mock_client.chat.completions.create.return_value = mock_completion
    mocker.patch("src.executor.OpenAI", return_value=mock_client)  # type: ignore
    mocker.patch.dict(os.environ, {"OPENAI_API_KEY": "sk-test"})  # type: ignore

    with open("test.txt", "w") as f:
        f.write("Hello {{ input }}")

    result = execute_prompt("test.txt", "gpt-3.5-turbo", "World")
    assert result == "GPT response"
    mock_client.chat.completions.create.assert_called_once()
    args, kwargs = mock_client.chat.completions.create.call_args
    assert kwargs["messages"][0]["content"] == "Hello World"

    os.remove("test.txt")


def test_execute_prompt_claude(mocker: object) -> None:
    # Mock Anthropic
    mock_client = MagicMock()
    mock_msg = MagicMock()
    mock_msg.content[0].text = "Claude response"
    mock_msg.content[0].type = "text"
    mock_client.messages.create.return_value = mock_msg
    mocker.patch("src.executor.Anthropic", return_value=mock_client)  # type: ignore
    mocker.patch.dict(os.environ, {"ANTHROPIC_API_KEY": "sk-ant-test"})  # type: ignore

    with open("test_c.txt", "w") as f:
        f.write("Hi {{ input }}")

    result = execute_prompt("test_c.txt", "claude-3-opus-20240229", "there")
    assert result == "Claude response"
    mock_client.messages.create.assert_called_once()

    os.remove("test_c.txt")


def test_execute_prompt_missing_key(mocker: object) -> None:
    mocker.patch.dict(os.environ, {}, clear=True)  # type: ignore
    with open("test_err.txt", "w") as f:
        f.write("test")

    with pytest.raises(ValueError, match="OPENAI_API_KEY environment variable not set"):
        execute_prompt("test_err.txt", "gpt-4", "")

    os.remove("test_err.txt")
