# Architecture

## Component Overview

```ascii
+-----------------------+       +----------------------+
|       CLI (Click)     | <---> |     User Input       |
+-----------------------+       +----------------------+
           |
           v
+-----------------------+
|  SchemaFaker (Core)   | <---> |   JSON Schema File   |
+-----------------------+
           |
           v
+-----------------------+       +----------------------+
|        Faker          | <---> |   Random Data Source |
+-----------------------+       +----------------------+
           |
           v
+-----------------------+
|      Formatters       |
| (JSON, CSV, SQL)      |
+-----------------------+
           |
           v
+-----------------------+
|    Output (Rich)      | <---> | stdout / File        |
+-----------------------+
```

## Components

1.  **CLI (`schema_faker.cli`)**:
    -   Entry point using `click`.
    -   Parses arguments (`--schema`, `--count`, `--format`, `--output`).
    -   Handles file I/O and errors.
    -   Uses `rich` for status updates and error messages.

2.  **Generator (`schema_faker.generator`)**:
    -   `SchemaFaker` class.
    -   Parses JSON Schema recursively.
    -   Maps schema `type` (string, integer, etc.) and `format` (email, date, etc.) to `Faker` providers.
    -   Handles constraints (`minimum`, `maximum`, `enum`).

3.  **Formatters (`schema_faker.formatters`)**:
    -   `format_json`: Uses `json.dumps`.
    -   `format_csv`: Uses `csv.DictWriter` (flattens or stringifies nested objects).
    -   `format_sql`: Generates `INSERT INTO` statements.

## Data Flow

1.  User runs `schema-faker generate --schema schema.json`.
2.  CLI reads and parses `schema.json`.
3.  CLI instantiates `SchemaFaker`.
4.  Loop `count` times:
    -   `SchemaFaker.generate(schema)` is called.
    -   Recursively builds a Python dictionary/list structure filled with fake data.
5.  CLI collects results into a list `data`.
6.  CLI calls appropriate formatter (e.g., `format_csv(data)`).
7.  Formatted string is written to output file or printed to stdout.

## Design Decisions

-   **Recursive Generation**: JSON Schema is recursive by nature (objects inside objects), so `SchemaFaker` uses recursion to generate nested data.
-   **Faker Integration**: We use `Faker` library for realistic data. We map standard JSON Schema `format` keywords to specific Faker methods.
-   **Output Handling**:
    -   **CSV**: Nested objects in CSV are problematic. We chose to JSON-stringify nested structures within CSV cells to maintain data integrity while fitting into the flat CSV model.
    -   **SQL**: We generate standard `INSERT` statements. String escaping is handled manually for simplicity, but in a production system, parameterized queries would be preferred (though this tool generates text, not executes SQL).
-   **Rich UI**: Used `rich` for better UX (spinners, colored errors) to make the tool pleasant to use.
