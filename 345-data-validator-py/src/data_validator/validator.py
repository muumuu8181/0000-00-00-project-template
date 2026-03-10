from __future__ import annotations

import re
from dataclasses import dataclass, field
from re import Pattern
from typing import Any, Callable


@dataclass
class Field:
    """
    Defines validation rules for a specific field.
    """

    type: type[Any]
    required: bool = True
    min_value: int | float | None = None
    max_value: int | float | None = None
    min_length: int | None = None
    max_length: int | None = None
    regex: str | Pattern[str] | None = None
    schema: Schema | None = None
    custom_validators: list[tuple[Callable[[Any], bool], str]] = field(
        default_factory=list
    )

    def validate(self, value: Any) -> list[str]:  # noqa: PLR0912
        """
        Validates the given value against the field's rules.
        Excluding nested schema validation.
        Returns a list of error messages.
        """
        errors: list[str] = []

        # Type check
        if not isinstance(value, self.type):
            errors.append(
                f"Expected type {self.type.__name__}, got {type(value).__name__}"
            )
            return errors

        # Value constraints (min/max value)
        if self.min_value is not None:
            # Check if comparison is supported
            try:
                if value < self.min_value:
                    errors.append(f"Value must be at least {self.min_value}")
            except TypeError:
                pass  # Should be covered by type check

        if self.max_value is not None:
            try:
                if value > self.max_value:
                    errors.append(f"Value must be at most {self.max_value}")
            except TypeError:
                pass

        # Length constraints
        if self.min_length is not None or self.max_length is not None:
            try:
                length = len(value)
                if self.min_length is not None and length < self.min_length:
                    errors.append(f"Length must be at least {self.min_length}")
                if self.max_length is not None and length > self.max_length:
                    errors.append(f"Length must be at most {self.max_length}")
            except TypeError:
                pass  # Only types with length support this

        # Regex
        if self.regex is not None:
            pattern = (
                self.regex
                if isinstance(self.regex, Pattern)
                else re.compile(self.regex)
            )
            if isinstance(value, str) and not pattern.search(value):
                errors.append(f"Value does not match pattern '{pattern.pattern}'")

        # Custom validators
        for validator_func, error_msg in self.custom_validators:
            try:
                if not validator_func(value):
                    errors.append(error_msg)
            except Exception as e:
                errors.append(f"Custom validation failed: {str(e)}")

        return errors


class Schema:
    """
    Defines the structure of the data using a collection of Fields.
    """

    def __init__(self, fields: dict[str, Field]):
        self.fields = fields

    def validate(self, data: dict[str, Any]) -> tuple[bool, dict[str, Any]]:
        """
        Validates the data against the schema.
        Returns (is_valid, errors).
        errors is a dictionary mapping field names to error messages
        (List[str] or nested Dict).
        """
        errors: dict[str, Any] = {}

        for field_name, field_def in self.fields.items():
            if field_name not in data:
                if field_def.required:
                    errors[field_name] = ["Field is required"]
                continue

            value = data[field_name]

            # 1. Validate constraints on the value itself
            field_errors = field_def.validate(value)

            # 2. If it's a nested schema and value is a dict, recurse
            nested_errors: dict[str, Any] = {}
            if field_def.schema and isinstance(value, dict):
                _, nested_errors = field_def.schema.validate(value)

            if field_errors or nested_errors:
                if nested_errors:
                    # If we have nested errors, we structure them.
                    # If there are also errors on the container itself,
                    # we put them in _errors.
                    if field_errors:
                        nested_errors["_errors"] = field_errors
                    errors[field_name] = nested_errors
                else:
                    errors[field_name] = field_errors

        return len(errors) == 0, errors
