import json
import os

import pytest
from click.testing import CliRunner

from schema_faker.cli import generate


@pytest.fixture
def runner():
    return CliRunner()


@pytest.fixture
def simple_schema(tmp_path):
    schema = {"type": "object", "properties": {"name": {"type": "string"}}}
    schema_file = tmp_path / "schema.json"
    with open(schema_file, "w") as f:
        json.dump(schema, f)
    return str(schema_file)


def test_generate_basic(runner, simple_schema):
    result = runner.invoke(generate, ["--schema", simple_schema])
    assert result.exit_code == 0
    assert "name" in result.output


def test_generate_count(runner, simple_schema):
    result = runner.invoke(generate, ["--schema", simple_schema, "--count", "3"])
    assert result.exit_code == 0
    data = json.loads(result.output)
    assert isinstance(data, list)
    assert len(data) == 3


def test_generate_format_csv(runner, simple_schema):
    result = runner.invoke(generate, ["--schema", simple_schema, "--format", "csv"])
    assert result.exit_code == 0
    assert "name" in result.output  # Header
    # Should have header and 1 row (default count 1)
    lines = result.output.strip().split("\n")
    # CSV output format:
    # name
    # <value>
    assert len(lines) >= 2


def test_generate_format_sql(runner, simple_schema):
    result = runner.invoke(generate, ["--schema", simple_schema, "--format", "sql"])
    assert result.exit_code == 0
    assert "INSERT INTO" in result.output


def test_generate_output_file(runner, simple_schema, tmp_path):
    output_file = tmp_path / "output.json"
    result = runner.invoke(
        generate, ["--schema", simple_schema, "--output", str(output_file)]
    )
    assert result.exit_code == 0
    assert os.path.exists(output_file)
    with open(output_file, "r") as f:
        data = json.load(f)
    assert "name" in data


def test_generate_missing_schema(runner):
    result = runner.invoke(generate, ["--schema", "nonexistent.json"])
    assert result.exit_code != 0
    # Click handles missing file check if type=click.Path(exists=True)
    assert "Invalid value" in result.output or "does not exist" in result.output


def test_generate_invalid_json(runner, tmp_path):
    schema_file = tmp_path / "invalid.json"
    with open(schema_file, "w") as f:
        f.write("{invalid json")

    result = runner.invoke(generate, ["--schema", str(schema_file)])
    assert result.exit_code == 1
    assert "Error parsing schema file" in result.output
