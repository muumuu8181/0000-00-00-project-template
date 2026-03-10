import json
from pathlib import Path

from src.validator import validate_env


def test_validate_env_valid(tmp_path: Path) -> None:
    schema = {
        "FOO": {"type": "string", "required": True},
        "BAR": {"type": "int", "default": 10},
    }
    env_content = "FOO=bar\nBAR=20"

    schema_file = tmp_path / "schema.json"
    schema_file.write_text(json.dumps(schema))

    env_file = tmp_path / ".env"
    env_file.write_text(env_content)

    issues = validate_env(env_file, schema_path=schema_file)
    assert len(issues) == 0


def test_validate_env_missing_required(tmp_path: Path) -> None:
    schema = {
        "FOO": {"type": "string", "required": True}
    }
    env_content = ""

    schema_file = tmp_path / "schema.json"
    schema_file.write_text(json.dumps(schema))

    env_file = tmp_path / ".env"
    env_file.write_text(env_content)

    issues = validate_env(env_file, schema_path=schema_file)
    assert len(issues) == 1
    assert issues[0].key == "FOO"
    assert issues[0].issue_type == "missing"


def test_validate_env_type_error(tmp_path: Path) -> None:
    schema = {"PORT": {"type": "int"}}
    env_content = "PORT=abc"

    schema_file = tmp_path / "schema.json"
    schema_file.write_text(json.dumps(schema))

    env_file = tmp_path / ".env"
    env_file.write_text(env_content)

    issues = validate_env(env_file, schema_path=schema_file)
    assert len(issues) == 1
    assert issues[0].key == "PORT"
    assert issues[0].issue_type == "type"


def test_validate_env_regex_error(tmp_path: Path) -> None:
    schema = {"EMAIL": {"type": "string", "regex": "^.+@.+$"}}
    env_content = "EMAIL=invalid-email"

    schema_file = tmp_path / "schema.json"
    schema_file.write_text(json.dumps(schema))

    env_file = tmp_path / ".env"
    env_file.write_text(env_content)

    issues = validate_env(env_file, schema_path=schema_file)
    assert len(issues) == 1
    assert issues[0].key == "EMAIL"
    assert issues[0].issue_type == "regex"


def test_validate_env_example_missing(tmp_path: Path) -> None:
    example_content = "FOO=bar\nBAZ=qux"
    env_content = "FOO=bar"

    example_file = tmp_path / ".env.example"
    example_file.write_text(example_content)

    env_file = tmp_path / ".env"
    env_file.write_text(env_content)

    issues = validate_env(env_file, example_path=example_file)
    assert len(issues) == 1
    assert issues[0].key == "BAZ"
    assert issues[0].issue_type == "missing"


def test_validate_env_allowed_values(tmp_path: Path) -> None:
    schema = {"ENV": {"type": "string", "allowed_values": ["dev", "prod"]}}
    env_content = "ENV=staging"

    schema_file = tmp_path / "schema.json"
    schema_file.write_text(json.dumps(schema))

    env_file = tmp_path / ".env"
    env_file.write_text(env_content)

    issues = validate_env(env_file, schema_path=schema_file)
    assert len(issues) == 1
    assert issues[0].key == "ENV"
    assert issues[0].issue_type == "value"


def test_validate_env_bool_values(tmp_path: Path) -> None:
    schema = {"DEBUG": {"type": "bool"}}
    schema_file = tmp_path / "schema.json"
    schema_file.write_text(json.dumps(schema))

    # Test valid bools
    valid_bools = ["true", "False", "1", "0", "yes", "NO"]
    for val in valid_bools:
        env_file = tmp_path / f".env_{val}"
        env_file.write_text(f"DEBUG={val}")
        issues = validate_env(env_file, schema_path=schema_file)
        assert len(issues) == 0, f"Failed for bool value: {val}"

    # Test invalid bool
    env_file = tmp_path / ".env_invalid"
    env_file.write_text("DEBUG=maybe")
    issues = validate_env(env_file, schema_path=schema_file)
    assert len(issues) == 1
    assert issues[0].issue_type == "type"
