# Architecture

This document describes the design and component structure of the `env-validator-cli`.

## Overview

The `env-validator-cli` is a command-line tool written in Python. It uses `Typer` for argument parsing and `Rich` for user interface. The core logic handles parsing `.env` files using `python-dotenv` and validating them against a schema defined in JSON format using `Pydantic`.

## Components

The application is structured into three main layers:

1.  **CLI Interface (Presentation Layer)**:
    -   Handles user input (arguments, options).
    -   Displays output (success messages, error tables).
    -   Implemented in `src/cli.py` and `src/main.py`.

2.  **Validator Logic (Application Layer)**:
    -   Orchestrates the validation process.
    -   Loads environment files and schema definitions.
    -   Compares keys and values.
    -   Generates a list of `ValidationIssue` objects.
    -   Implemented in `src/validator.py`.

3.  **Data Models (Domain Layer)**:
    -   Defines the structure of the schema (`EnvVarSchema`).
    -   Ensures the schema file itself is valid.
    -   Implemented in `src/schema.py`.

## Flow Diagram

```ascii
+-------------+      +-----------------+      +------------------+
|   User      | ---> |     CLI App     | ---> |   Validator      |
+-------------+      | (src/cli.py)    |      | (src/validator.py)|
                     +-----------------+      +------------------+
                             |                         |
                             v                         v
                     +-----------------+      +------------------+
                     |  Rich Console   |      |  Schema Models   |
                     | (Output)        |      | (src/schema.py)  |
                     +-----------------+      +------------------+
                                                       ^
                                                       |
                                              +------------------+
                                              |  Pydantic        |
                                              | (Validation Lib) |
                                              +------------------+
```

## Detailed Flow

1.  **Initialization**:
    -   User runs `env-validator validate .env --schema schema.json`.
    -   `src/main.py` invokes the Typer app.

2.  **Loading**:
    -   `src/validator.py` loads `.env` content using `python-dotenv`.
    -   It loads `schema.json` and validates it against `SchemaDefinition` using Pydantic.

3.  **Validation**:
    -   The validator iterates through schema rules.
    -   For each rule, it checks:
        -   **Presence**: Is the key in `.env`? (if required)
        -   **Type**: Does the value match `int`, `bool`, `float`, or `string`?
        -   **Constraints**: Does it match regex or allowed values?
    -   It also checks for keys present in `.env.example` but missing in `.env`.

4.  **Reporting**:
    -   Any issues found are collected as `ValidationIssue` objects.
    -   The CLI formats these issues into a table using `Rich`.
    -   If issues exist, the process exits with a non-zero status code.

## Design Decisions

-   **JSON Schema**: Chosen for simplicity and language-agnostic nature. Users can easily generate or modify JSON without learning a complex DSL.
-   **Pydantic**: Used for strict validation of the schema file itself and internal data handling.
-   **Rich**: Provides a modern, readable terminal output, critical for a CLI tool.
-   **Strict Typing**: The codebase uses full type hints and `mypy --strict` to ensure robustness.
