import json
import re
from pathlib import Path
from typing import Dict, List, Optional

from dotenv import dotenv_values
from pydantic import ValidationError

from src.schema import EnvVarSchema, SchemaDefinition


class ValidationIssue:
    """Represents a single validation issue found in the .env file."""

    def __init__(self, key: str, issue_type: str, message: str):
        self.key = key
        self.issue_type = issue_type  # "missing", "type", "regex", "value", "extra"
        self.message = message

    def __repr__(self) -> str:
        return (
            f"ValidationIssue(key={self.key}, type={self.issue_type}, "
            f"msg={self.message})"
        )


def load_env_file(path: Path) -> Dict[str, Optional[str]]:
    """Loads a .env file into a dictionary."""
    if not path.exists():
        raise FileNotFoundError(f"Environment file not found: {path}")

    # dotenv_values returns Dict[str, Optional[str]]
    return dotenv_values(path)


def load_schema(path: Path) -> Dict[str, EnvVarSchema]:
    """Loads and validates the schema definition from a JSON file."""
    if not path.exists():
        raise FileNotFoundError(f"Schema file not found: {path}")

    with open(path, "r") as f:
        try:
            data = json.load(f)
        except json.JSONDecodeError as e:
            raise ValueError(f"Invalid JSON in schema file: {e}") from e

    try:
        schema = SchemaDefinition.model_validate(data)
        return schema.root
    except ValidationError as e:
        raise ValueError(f"Schema validation error: {e}") from e


def check_type(value: str, expected_type: str) -> bool:
    """Checks if the string value matches the expected type."""
    if expected_type == "string":
        return True
    if expected_type == "int":
        try:
            int(value)
            return True
        except ValueError:
            return False
    if expected_type == "float":
        try:
            float(value)
            return True
        except ValueError:
            return False
    if expected_type == "bool":
        return value.lower() in ("true", "false", "1", "0", "yes", "no")
    return False


def validate_value(key: str, value: str, rule: EnvVarSchema) -> List[ValidationIssue]:
    """Validates a single value against its schema rule."""
    issues = []

    # Type check
    if not check_type(value, rule.type):
        issues.append(
            ValidationIssue(
                key, "type", f"Value '{value}' is not of type '{rule.type}'"
            )
        )
        return issues  # Stop further checks if type fails drastically

    # Allowed values
    if rule.allowed_values is not None:
        # Since env vars are strings, let's cast allowed values to string.
        str_allowed = [
            str(v).lower() if rule.type == "bool" else str(v)
            for v in rule.allowed_values
        ]
        check_val = value.lower() if rule.type == "bool" else value

        if check_val not in str_allowed:
            issues.append(
                ValidationIssue(
                    key,
                    "value",
                    f"Value '{value}' is not in allowed values: {rule.allowed_values}",
                )
            )

    # Regex (only for strings)
    if rule.type == "string" and rule.regex:
        if not re.match(rule.regex, value):
            issues.append(
                ValidationIssue(
                    key, "regex", f"Value '{value}' does not match regex '{rule.regex}'"
                )
            )

    return issues


def validate_env(
    env_path: Path,
    schema_path: Optional[Path] = None,
    example_path: Optional[Path] = None,
) -> List[ValidationIssue]:
    """
    Validates an environment file against a schema and/or an example file.
    """
    issues = []

    # Load Env
    try:
        env_vars = load_env_file(env_path)
    except FileNotFoundError as e:
        return [ValidationIssue("FILE", "error", str(e))]

    # Load Schema if provided
    schema_rules: Dict[str, EnvVarSchema] = {}
    if schema_path:
        try:
            schema_rules = load_schema(schema_path)
        except (FileNotFoundError, ValueError) as e:
             return [ValidationIssue("SCHEMA", "error", str(e))]

    # Load Example if provided
    example_vars: Dict[str, Optional[str]] = {}
    if example_path:
        try:
            example_vars = load_env_file(example_path)
        except FileNotFoundError as e:
            return [ValidationIssue("EXAMPLE", "error", str(e))]

    # 1. Check Missing Required Keys (from Schema)
    for key, rule in schema_rules.items():
        if rule.required and (
            key not in env_vars or env_vars[key] is None or env_vars[key] == ""
        ):
            # Check if default exists
            if rule.default is not None:
                continue

            issues.append(ValidationIssue(key, "missing", "Missing required variable"))

    # 2. Check Missing Keys (from Example)
    for key in example_vars:
        if key not in env_vars:
            # Check if we already reported it
            if not any(i.key == key and i.issue_type == "missing" for i in issues):
                issues.append(
                    ValidationIssue(
                        key, "missing", "Missing variable present in .env.example"
                    )
                )

    # 3. Validate Values
    for key, value in env_vars.items():
        if value is None:
            value = ""

        if key in schema_rules:
            rule = schema_rules[key]
            issues.extend(validate_value(key, value, rule))

    return issues
