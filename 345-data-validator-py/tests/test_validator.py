from typing import Any

from data_validator import Field, Schema


def test_basic_validation() -> None:
    schema = Schema(
        {
            "name": Field(type=str, min_length=1),
            "age": Field(type=int, min_value=0),
        }
    )

    data = {"name": "Alice", "age": 30}
    is_valid, errors = schema.validate(data)
    assert is_valid
    assert errors == {}


def test_required_field_missing() -> None:
    schema = Schema(
        {
            "name": Field(type=str, required=True),
            "age": Field(type=int, required=False),
        }
    )

    data = {"age": 30}
    is_valid, errors = schema.validate(data)
    assert not is_valid
    assert "name" in errors
    assert errors["name"] == ["Field is required"]


def test_type_mismatch() -> None:
    schema = Schema(
        {
            "age": Field(type=int),
        }
    )

    data = {"age": "thirty"}
    is_valid, errors = schema.validate(data)
    assert not is_valid
    assert "age" in errors
    assert "Expected type int, got str" in errors["age"][0]


def test_min_max_value() -> None:
    schema = Schema(
        {
            "score": Field(type=int, min_value=0, max_value=100),
        }
    )

    # Valid boundary
    assert schema.validate({"score": 0})[0]
    assert schema.validate({"score": 100})[0]

    # Invalid boundary
    is_valid, errors = schema.validate({"score": -1})
    assert not is_valid
    assert "Value must be at least 0" in errors["score"]

    is_valid, errors = schema.validate({"score": 101})
    assert not is_valid
    assert "Value must be at most 100" in errors["score"]


def test_min_max_length() -> None:
    schema = Schema(
        {
            "code": Field(type=str, min_length=2, max_length=4),
        }
    )

    # Valid
    assert schema.validate({"code": "AB"})[0]
    assert schema.validate({"code": "ABCD"})[0]

    # Invalid
    is_valid, errors = schema.validate({"code": "A"})
    assert not is_valid
    assert "Length must be at least 2" in errors["code"]

    is_valid, errors = schema.validate({"code": "ABCDE"})
    assert not is_valid
    assert "Length must be at most 4" in errors["code"]


def test_regex() -> None:
    schema = Schema({"email": Field(type=str, regex=r"^[\w\.-]+@[\w\.-]+\.\w+$")})

    assert schema.validate({"email": "test@example.com"})[0]

    is_valid, errors = schema.validate({"email": "invalid-email"})
    assert not is_valid
    assert "Value does not match pattern" in errors["email"][0]


def test_custom_validator() -> None:
    def is_even(v: Any) -> bool:
        return bool(v % 2 == 0)

    schema = Schema(
        {"num": Field(type=int, custom_validators=[(is_even, "Must be even")])}
    )

    assert schema.validate({"num": 2})[0]

    is_valid, errors = schema.validate({"num": 3})
    assert not is_valid
    assert "Must be even" in errors["num"]


def test_nested_schema() -> None:
    address_schema = Schema(
        {
            "city": Field(type=str, required=True),
            "zip": Field(type=str, min_length=5),
        }
    )

    user_schema = Schema(
        {
            "name": Field(type=str),
            "address": Field(type=dict, schema=address_schema),
        }
    )

    # Valid
    data = {"name": "Bob", "address": {"city": "NY", "zip": "10001"}}
    assert user_schema.validate(data)[0]

    # Invalid nested
    data_invalid = {
        "name": "Bob",
        "address": {"city": "NY", "zip": "123"},  # too short
    }
    is_valid, errors = user_schema.validate(data_invalid)
    assert not is_valid
    assert "address" in errors
    assert "zip" in errors["address"]
    assert "Length must be at least 5" in errors["address"]["zip"][0]


def test_nested_schema_and_parent_constraints() -> None:
    # Test errors on both parent field and nested fields
    # Example: address is a dict, must have max 2 keys, AND nested content validation
    # Note: current implementation doesn't support dict-level constraints easily
    # via Field(min_length=...) on dict, except generic length. Let's test that.

    child_schema = Schema({"a": Field(type=int)})
    parent_schema = Schema(
        {"wrapper": Field(type=dict, max_length=1, schema=child_schema)}
    )

    data = {"wrapper": {"a": 1, "b": 2}}
    # "b" is ignored by child_schema (allow unknown), but "wrapper" has length 2

    is_valid, errors = parent_schema.validate(data)
    assert not is_valid
    assert "wrapper" in errors
    # Should have _errors for parent constraints
    # In this case, nested_errors is empty,
    # so errors["wrapper"] = ["Length must be at most 1"]
    assert "Length must be at most 1" in errors["wrapper"][0]

    # Now let's test BOTH failing
    child_schema_fail = Schema({"a": Field(type=int, min_value=10)})
    parent_schema_fail = Schema(
        {"wrapper": Field(type=dict, max_length=1, schema=child_schema_fail)}
    )

    data_fail = {"wrapper": {"a": 5, "b": 2}}  # length 2 (fail), a=5 < 10 (fail)

    is_valid, errors = parent_schema_fail.validate(data_fail)
    assert not is_valid

    wrapper_errors = errors["wrapper"]
    assert isinstance(wrapper_errors, dict)
    assert "_errors" in wrapper_errors
    assert "Length must be at most 1" in wrapper_errors["_errors"][0]
    assert "a" in wrapper_errors
    assert "Value must be at least 10" in wrapper_errors["a"][0]


def test_custom_validator_exception() -> None:
    def broken_validator(v: Any) -> bool:
        raise ValueError("Oops")

    schema = Schema(
        {
            "v": Field(
                type=str, custom_validators=[(broken_validator, "Should not happen")]
            )
        }
    )

    is_valid, errors = schema.validate({"v": "test"})
    assert not is_valid
    assert "Custom validation failed: Oops" in errors["v"][0]


def test_ignore_unknown_fields() -> None:
    schema = Schema({"a": Field(type=int)})
    data = {"a": 1, "b": 2}
    is_valid, errors = schema.validate(data)
    assert is_valid
    assert errors == {}


def test_optional_fields() -> None:
    schema = Schema({"a": Field(type=int, required=False)})
    assert schema.validate({})[0]
    assert schema.validate({"a": 1})[0]
