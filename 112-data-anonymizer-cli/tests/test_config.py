from pathlib import Path

import pytest

from src.config import AnonymizerConfig


def test_load_valid_config(tmp_path):
    config_file = tmp_path / "config.yaml"
    config_file.write_text("""
seed: 123
rules:
  - column: email
    action: mask_email
  - column: name
    action: hash
""")
    config = AnonymizerConfig.load(config_file)
    assert config.seed == 123
    assert len(config.rules) == 2
    assert config.rules[0].column == "email"
    assert config.rules[0].action == "mask_email"


def test_load_invalid_action(tmp_path):
    config_file = tmp_path / "config.yaml"
    config_file.write_text("""
rules:
  - column: name
    action: invalid_action
""")
    with pytest.raises(ValueError, match="Invalid action"):
        AnonymizerConfig.load(config_file)


def test_missing_value_for_replace(tmp_path):
    config_file = tmp_path / "config.yaml"
    config_file.write_text("""
rules:
  - column: name
    action: replace
""")
    with pytest.raises(ValueError, match="Action 'replace' requires a 'value' field"):
        AnonymizerConfig.load(config_file)


def test_file_not_found():
    with pytest.raises(FileNotFoundError):
        AnonymizerConfig.load(Path("nonexistent.yaml"))


def test_invalid_yaml(tmp_path):
    config_file = tmp_path / "config.yaml"
    config_file.write_text("invalid: yaml: :")
    with pytest.raises(ValueError, match="Invalid YAML file"):
        AnonymizerConfig.load(config_file)


def test_config_not_dict(tmp_path):
    config_file = tmp_path / "config.yaml"
    config_file.write_text("- list\n- instead\n- of\n- dict")
    with pytest.raises(ValueError, match="Config must be a dictionary"):
        AnonymizerConfig.load(config_file)


def test_rules_not_list(tmp_path):
    config_file = tmp_path / "config.yaml"
    config_file.write_text("rules: not_a_list")
    with pytest.raises(ValueError, match="'rules' must be a list"):
        AnonymizerConfig.load(config_file)


def test_rule_not_dict(tmp_path):
    config_file = tmp_path / "config.yaml"
    config_file.write_text("rules:\n  - not_a_dict")
    with pytest.raises(ValueError, match="Each rule must be a dictionary"):
        AnonymizerConfig.load(config_file)


def test_missing_column(tmp_path):
    config_file = tmp_path / "config.yaml"
    config_file.write_text("""
rules:
  - action: hash
""")
    with pytest.raises(ValueError, match="Rule missing 'column' field"):
        AnonymizerConfig.load(config_file)


def test_missing_action(tmp_path):
    config_file = tmp_path / "config.yaml"
    config_file.write_text("""
rules:
  - column: email
""")
    with pytest.raises(ValueError, match="Rule missing 'action' field"):
        AnonymizerConfig.load(config_file)
