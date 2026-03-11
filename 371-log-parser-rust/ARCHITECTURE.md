# Log Parser Architecture

## Overview

The Log Parser is designed for high-performance and flexible log processing. It uses a modular architecture with pluggable parsers, filters, and aggregators.

## Core Components

### 1. **Parser Modules** (`src/parsers/`)

*   **`nom` Parser Combinators**: The core parsing logic relies on `nom`, a parser combinator library. This allows for constructing complex parsers from simpler ones (e.g., parsing a number, a quoted string, or an IP address).
*   **Zero-Copy Logic**: Wherever possible, parsers operate on slices (`&str`) to minimize memory allocation. However, the final `LogEntry` structure owns its data (`String`) for safety and ease of use in higher-level applications.
*   **Format Support**:
    *   **Apache/Nginx**: Implemented using `nom` sequences and combinators to handle the structured but whitespace-sensitive Common/Combined Log Formats.
    *   **JSON**: Uses `serde_json` for robust JSON parsing, mapping fields to a standard `LogEntry` structure.
    *   **Syslog**: Implemented specifically for RFC 3164 (BSD Syslog), handling priority, timestamp, hostname, and tag extraction.
    *   **Custom**: A runtime parser generator that interprets a format string (e.g., `%{IP:ip}`) and builds a chain of `nom` parsers dynamically.

### 2. **Data Model** (`src/models.rs`)

*   **`LogEntry`**: The central data structure representing a parsed log line. It normalizes common fields like `timestamp`, `service`, `level`, and `message`, while keeping other fields in a flexible `HashMap<String, Value>`.
*   **`LogLevel`**: An enum representing standard log levels (DEBUG, INFO, WARN, ERROR, FATAL), with ordering support for filtering.

### 3. **Processing Pipeline** (`src/lib.rs`)

*   **`LogProcessor`**: The main entry point. It orchestrates the parsing, filtering, and statistics collection.
*   **Streaming**: The `process_stream` method uses `BufReader` and `lines()` iterator to process files line-by-line, enabling processing of files larger than available RAM.
*   **Filtering** (`src/filter.rs`): A simple rule engine that evaluates conditions (Equality, Contains, LevelGe) against each parsed `LogEntry`.
*   **Statistics** (`src/stats.rs`): An in-memory aggregator that counts occurrences of log levels, services, and arbitrary fields.

## Algorithmic Complexity

*   **Parsing**: Generally O(N) where N is the length of the log line. `nom` ensures efficient backtracking and minimal overhead.
*   **Filtering**: O(M * F) per entry, where M is the number of filter conditions and F is the cost of field lookup/comparison (usually constant or proportional to field length).
*   **Stats Aggregation**: O(K) per entry, where K is the number of fields being tracked. Uses `HashMap` for O(1) average time complexity insertion/update.
*   **Memory Usage**:
    *   **Streaming**: O(L) where L is the length of the longest line (plus buffer overhead).
    *   **Batch**: O(Total Size) if using `process` to load all entries into a `Vec`.

## Error Handling

Errors are propagated using `thiserror` and standard `Result` types. Parsing errors for individual lines can be logged or ignored depending on configuration, allowing the processor to continue through malformed input in a stream.
