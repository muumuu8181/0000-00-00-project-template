# Architecture

## Design Overview

The library is designed around two main classes: `Schema` and `Field`. The goal is to provide a declarative way to define data structures and validate them against input data, ensuring type safety and logical constraints.

## Core Components

### `Field` Class

The `Field` class is a data container (dataclass) that holds validation rules for a single data point. It does not store the data itself but defines constraints.

**Attributes:**
- `type`: The expected Python type.
- `required`: Whether the field must be present.
- `default`: (Optional) Default value if missing (not strictly validation, but useful metadata).
- `min_value`, `max_value`: Constraints for orderable types.
- `min_length`, `max_length`: Constraints for sized types.
- `regex`: Pattern for string matching.
- `schema`: A nested `Schema` instance for hierarchical validation.
- `custom_validators`: A list of callables for arbitrary logic.

**Validation Logic:**
The `Field` class exposes a `validate(value)` method that runs checks in a specific order:
1.  Type check (if value is present).
2.  Value constraints (min/max).
3.  Length constraints.
4.  Regex pattern.
5.  Nested schema validation.
6.  Custom validators.

### `Schema` Class

The `Schema` class represents a collection of named `Field`s. It mirrors the structure of a dictionary.

**Validation Logic:**
The `validate(data)` method iterates through the defined fields:
1.  Checks for missing required fields.
2.  Retrieves the value from the input data.
3.  Delegates validation to the corresponding `Field` object.
4.  Collects errors keyed by field name.

### Error Handling

Errors are collected in a dictionary structure that mirrors the input data.
- Simple fields map to a list of error strings.
- Nested fields map to a nested dictionary of errors.

Example Error Structure:
```json
{
  "username": ["Length must be at least 3"],
  "address": {
    "zipcode": ["Pattern mismatch"]
  }
}
```

## Algorithms

-   **Traversal**: The validation traverses the schema definition. For each field in the schema, it looks up the value in the input data. This ensures that unknown fields in the input data are ignored (allow-listing behavior), or we could add a strict mode to forbid unknown fields (currently not in scope but extensible).
-   **Recursion**: Nested validation is handled via recursion. A `Field` can hold a reference to another `Schema`. When the `Field` encounters a dictionary value and has a sub-schema, it calls `sub_schema.validate(value)`.

## Complexity

-   **Time Complexity**: O(N), where N is the total number of fields (including nested ones) in the input data that match the schema. Each field involves constant-time checks (assuming regex and custom validators are efficient).
-   **Space Complexity**: O(D), where D is the depth of the nesting, due to the recursion stack. The error dictionary also scales with the number of invalid fields.
