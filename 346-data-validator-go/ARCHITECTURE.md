# Data Validator Go Architecture

This document describes the architectural design and key components of the `data-validator-go` library.

## Overview

The library is designed to validate Go structs and other data types using a combination of reflection (`reflect` package) and standard validation rules. It supports both declarative validation via struct tags and imperative validation via a builder pattern.

## Core Components

### 1. `Validator` Struct

The `Validator` struct is the main entry point. It holds:
- **Registry**: A map of registered validation functions (`map[string]ValidatorFunc`).
- **Cache**: A cache for compiled regular expressions (optional implementation detail).

### 2. Validation Logic (`Validate` Method)

The `Validate` method uses deep recursion to traverse the input value:
- **Reflection**: It uses `reflect.ValueOf` and `reflect.TypeOf` to inspect the structure of the input.
- **Traversal**: It iterates over struct fields. If a field is a struct, slice, or map, it recursively validates its elements.
- **Tag Parsing**: For each field, it parses the `validate` tag (e.g., `validate:"required,min=5"`).
- **Rule Application**: It applies the corresponding validator function for each rule found in the tag.

### 3. Error Handling

Validation errors are collected in a `ValidationErrors` slice, which implements the `error` interface. Each error is a `ValidationError` struct containing:
- **Field**: The full path to the field (e.g., `User.Address.Street`).
- **Tag**: The validation rule that failed (e.g., `min`).
- **Param**: The parameter associated with the rule (e.g., `5`).
- **Value**: The actual value that failed validation.
- **Message**: A human-readable error message.

This allows the caller to get a complete list of all validation failures, rather than stopping at the first error.

### 4. Builder Pattern (`Builder` Struct)

The `Builder` struct provides a fluent interface for manual validation:
- **State**: It maintains a list of `fieldValidator` objects, each representing a field and its rules.
- **Chaining**: Methods like `Required()`, `Min()`, `Regex()` add rules to the current field.
- **Execution**: `Validate()` iterates over all configured fields and rules, executing them and aggregating errors.

## Algorithm Details

### Recursive Validation

The core algorithm is a depth-first traversal of the data structure:
1.  Check if the current value is valid (non-nil for pointers/interfaces).
2.  If it's a struct, iterate over exported fields.
    -   Construct the field path (e.g., `Parent.Child`).
    -   Parse tags.
    -   Apply validators.
    -   Recurse if the field is a nested struct, slice, or map.
3.  If it's a slice/array, iterate over elements with index path (e.g., `Items[0]`).
4.  If it's a map, iterate over values with key path (e.g., `Config["timeout"]`).

### Tag Parsing

Tags are parsed by splitting on `,` for rules and `=` for parameters.
Example: `required,min=5`
- Rule 1: `required`, Param: `""`
- Rule 2: `min`, Param: `5`

## Performance Considerations

- **Reflection Overhead**: Using `reflect` has a runtime cost. However, it is necessary for generic struct validation.
- **Regex Compilation**: Regular expressions should be compiled once and cached if used frequently (or compiled on `New()` if passed as arguments, though tags are strings so they are compiled on the fly or cached). In this implementation, simple `regexp.MatchString` might be used for simplicity, or a cache map for tag regexes.

## Future Improvements

-   **Parallel Validation**: Validating independent fields concurrently.
-   **Custom Error Messages**: Allowing users to override default error messages via tags.
-   **Cross-Field Validation**: Validating fields based on other fields (e.g., `password_confirm` matches `password`).
