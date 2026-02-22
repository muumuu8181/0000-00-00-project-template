import pytest

from schema_faker.generator import SchemaFaker


@pytest.fixture
def faker():
    return SchemaFaker()


def test_generate_string(faker):
    schema = {"type": "string"}
    result = faker.generate(schema)
    assert isinstance(result, str)


def test_generate_integer(faker):
    schema = {"type": "integer", "minimum": 10, "maximum": 20}
    result = faker.generate(schema)
    assert isinstance(result, int)
    assert 10 <= result <= 20


def test_generate_number(faker):
    schema = {"type": "number", "minimum": 1.5, "maximum": 5.5}
    result = faker.generate(schema)
    assert isinstance(result, float)
    assert 1.5 <= result <= 5.5


def test_generate_boolean(faker):
    schema = {"type": "boolean"}
    result = faker.generate(schema)
    assert isinstance(result, bool)


def test_generate_enum(faker):
    schema = {"enum": ["A", "B", "C"]}
    result = faker.generate(schema)
    assert result in ["A", "B", "C"]


def test_generate_object(faker):
    schema = {
        "type": "object",
        "properties": {"name": {"type": "string"}, "age": {"type": "integer"}},
        "required": ["name", "age"],
    }
    result = faker.generate(schema)
    assert isinstance(result, dict)
    assert "name" in result
    assert "age" in result
    assert isinstance(result["name"], str)
    assert isinstance(result["age"], int)


def test_generate_array(faker):
    schema = {
        "type": "array",
        "items": {"type": "string"},
        "minItems": 3,
        "maxItems": 3,
    }
    result = faker.generate(schema)
    assert isinstance(result, list)
    assert len(result) == 3
    assert all(isinstance(x, str) for x in result)


def test_generate_nested(faker):
    schema = {
        "type": "object",
        "properties": {
            "user": {
                "type": "object",
                "properties": {
                    "id": {"type": "integer"},
                    "tags": {"type": "array", "items": {"type": "string"}},
                },
                "required": ["id", "tags"],
            }
        },
        "required": ["user"],
    }
    result = faker.generate(schema)
    assert isinstance(result, dict)
    assert "user" in result
    assert isinstance(result["user"]["id"], int)
    assert isinstance(result["user"]["tags"], list)


def test_generate_format_email(faker):
    schema = {"type": "string", "format": "email"}
    result = faker.generate(schema)
    assert isinstance(result, str)
    assert "@" in result


def test_generate_format_uuid(faker):
    schema = {"type": "string", "format": "uuid"}
    result = faker.generate(schema)
    assert isinstance(result, str)
    assert len(result) == 36


def test_generate_null(faker):
    schema = {"type": "null"}
    result = faker.generate(schema)
    assert result is None


def test_generate_invalid_schema(faker):
    schema = {}
    result = faker.generate(schema)
    assert result is None
