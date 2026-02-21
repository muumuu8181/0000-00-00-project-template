from typing import Any

import pytest
from voluptuous import Error

from src.config import load_config


def test_load_config_valid(monkeypatch: Any) -> None:
    monkeypatch.setenv("HA_URL", "http://homeassistant.local:8123")
    monkeypatch.setenv("HA_TOKEN", "long_lived_token_12345")
    monkeypatch.setenv("SLEEP_PROVIDER_TOKEN", "provider_token")

    config = load_config()
    assert config["HA_URL"] == "http://homeassistant.local:8123"
    assert config["HA_TOKEN"] == "long_lived_token_12345"
    assert config["SLEEP_PROVIDER_TOKEN"] == "provider_token"


def test_load_config_missing_url(monkeypatch: Any) -> None:
    monkeypatch.delenv("HA_URL", raising=False)
    monkeypatch.setenv("HA_TOKEN", "token_12345")

    with pytest.raises(Error):
        load_config()


def test_load_config_invalid_url(monkeypatch: Any) -> None:
    monkeypatch.setenv("HA_URL", "not_a_url")
    monkeypatch.setenv("HA_TOKEN", "token_12345")

    with pytest.raises(Error):
        load_config()


def test_load_config_missing_token(monkeypatch: Any) -> None:
    monkeypatch.setenv("HA_URL", "http://localhost:8123")
    monkeypatch.delenv("HA_TOKEN", raising=False)

    with pytest.raises(Error):
        load_config()
