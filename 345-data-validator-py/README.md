# Data Validator (Python)

A robust data validation library for Python, designed to define schemas with various rules, validate nested objects, and collect comprehensive error messages.

## Features

- **Schema Definition**: Define schemas using declarative syntax.
- **Validation Rules**:
  - Type checking
  - Required fields
  - Min/Max values (for numbers and strings)
  - Regex matching
  - Custom validation functions
- **Nested Validation**: Support for recursive object validation.
- **Error Collection**: Collects all validation errors instead of stopping at the first failure.
- **Formatted Messages**: Provides clear and structured error messages.

## Installation

This library requires Python 3.9 or higher.

Since this is a standalone library in a monorepo, you can include it in your project by copying the source or installing it if it were published.

## Usage

### Basic Usage

```python
from data_validator import Schema, Field

schema = Schema({
    "username": Field(type=str, required=True, min_length=3, max_length=20),
    "age": Field(type=int, min_value=18),
    "email": Field(type=str, regex=r"^[\w\.-]+@[\w\.-]+\.\w+$")
})

data = {
    "username": "jules",
    "age": 25,
    "email": "jules@example.com"
}

is_valid, errors = schema.validate(data)
if is_valid:
    print("Data is valid!")
else:
    print("Validation errors:", errors)
```

### Nested Objects

```python
address_schema = Schema({
    "city": Field(type=str, required=True),
    "zipcode": Field(type=str, regex=r"^\d{5}$")
})

user_schema = Schema({
    "name": Field(type=str, required=True),
    "address": Field(type=dict, schema=address_schema)
})

data = {
    "name": "Alice",
    "address": {
        "city": "Wonderland",
        "zipcode": "12345"
    }
}

is_valid, errors = user_schema.validate(data)
```

### Custom Validation

```python
def is_even(value):
    return value % 2 == 0

schema = Schema({
    "number": Field(type=int, custom_validators=[(is_even, "Must be even")])
})
```

## API Reference

### `Field`

Defines validation rules for a specific field.

- `type`: Expected type (e.g., `str`, `int`, `dict`).
- `required`: Boolean, default `True`.
- `min_value` / `max_value`: For numeric comparisons.
- `min_length` / `max_length`: For string/list length comparisons.
- `regex`: Regular expression pattern for strings.
- `schema`: Nested `Schema` object for `dict` types.
- `custom_validators`: List of `(function, error_message)` tuples.

### `Schema`

Defines the structure of the data.

- `__init__(fields: Dict[str, Field])`: Initialize with a dictionary of fields.
- `validate(data: Dict) -> Tuple[bool, Dict[str, Any]]`: Validates the data against the schema. Returns a success boolean and a dictionary of errors.

## Development

### Running Tests

```bash
make test
```

### Linting

```bash
make lint
```
