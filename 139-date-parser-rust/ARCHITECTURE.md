# Architecture

## Components

The library is divided into the following modules:

- **`lib.rs`**: The main entry point. It orchestrates the parsing process.
- **`parser.rs`**: Handles standard date formats (ISO8601, RFC3339, US, EU, etc.). It iterates through a predefined list of 50+ format strings.
- **`natural.rs`**: Handles natural language inputs (e.g., "tomorrow", "next Monday") using regular expressions.
- **`error.rs`**: Defines custom `DateParserError` using `thiserror`.

## Flow

1.  **Parse Target Timezone**:
    - The `timezone` argument (optional) is parsed into a `chrono_tz::Tz` object. Defaults to UTC if `None`.

2.  **Attempt Standard Parsing (`parser::parse_standard`)**:
    - Tries `DateTime::parse_from_rfc3339` first for strict compliance.
    - Iterates through the list of format strings.
    - Attempts to parse as `DateTime<FixedOffset>` (with timezone).
    - If that fails, attempts to parse as `NaiveDateTime` (without timezone).
    - If successful:
        - If `DateTime<FixedOffset>`: Convert to target timezone.
        - If `NaiveDateTime`: Assume input is in target timezone (or local time in target location).

3.  **Attempt Natural Language Parsing (`natural::parse_natural`)**:
    - If standard parsing fails, natural language is attempted.
    - Uses regular expressions to match phrases like "tomorrow", "next [day]", "in X days".
    - Calculates the result relative to `Utc::now()` converted to the target timezone.
    - Returns a `NaiveDateTime` representing the calculated date/time.
    - Converts the result to `DateTime<Tz>` in the target timezone.

4.  **Error Handling**:
    - If both strategies fail, returns `DateParserError::ParseError`.
    - If timezone string is invalid, returns `DateParserError::TimezoneError`.

## Design Decisions

-   **Sequential Format Trial**: While brute-force checking 50+ formats is not the most performant for high-throughput scenarios, it provides maximum flexibility and correctness for varied inputs without complex heuristics.
-   **Chrono Ecosystem**: `chrono` and `chrono-tz` are standard, well-tested libraries in the Rust ecosystem.
-   **Regex for NLP**: A lightweight regex-based approach avoids heavy NLP dependencies while covering the most common use cases.
