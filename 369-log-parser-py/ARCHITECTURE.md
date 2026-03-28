# Architecture

## Overview

The `369-log-parser-py` library is designed to ingest raw log lines from various sources, parse them into a structured format, and provide tools for filtering and aggregation.

The core components are:
1.  **Models**: `LogEntry` dataclass.
2.  **Parsers**: Transform raw strings into `LogEntry` objects.
3.  **Analyzer**: Processes collections of `LogEntry` objects.

## Component Design

### 1. Data Models (`src/log_parser/models.py`)

The `LogEntry` dataclass is the central data structure. It standardizes disparate log formats into a common schema:
- `timestamp`: Unified `datetime` object.
- `level`: Log severity (INFO, ERROR, etc.).
- `message`: The main content.
- `extra`: A dictionary for format-specific fields (e.g., HTTP status code, user ID).

### 2. Parsers (`src/log_parser/parsers.py`)

The parsing logic is based on the Strategy pattern, where `LogParser` is the abstract base class.

- **RegexLogParser**: Uses Python's `re` module. It compiles the regex pattern once during initialization for efficiency. It maps named regex groups to `LogEntry` fields.
    - `ApacheCommonParser` / `ApacheCombinedParser`: Pre-defined regex patterns for standard Web Server logs.
    - `SyslogParser`: Pre-defined regex for RFC 3164 style syslog messages.
- **JsonLogParser**: Uses Python's built-in `json` module. It requires configuration to map JSON keys to standard fields (`timestamp`, `level`, `message`).

**Error Handling**: All parsers raise `LogParserError` for predictable error handling, wrapping underlying `json.JSONDecodeError` or regex mismatches.

### 3. Analyzer (`src/log_parser/analyzer.py`)

The `LogAnalyzer` class wraps a list of `LogEntry` objects and provides method chaining for filtering.

- **Filtering**:
    - `filter_by_level`, `filter_by_time_range`, `filter_by_pattern` return a new `LogAnalyzer` instance containing the filtered subset.
    - This allows fluent interfaces: `analyzer.filter_by_level("ERROR").filter_by_time_range(...)`.
- **Aggregation**:
    - `count_by_level`, `count_by_field` use `collections.Counter` for O(N) frequency counting.
    - `count_over_time` buckets timestamps by minute, hour, or day. It sorts the keys to ensure chronological output.

## Algorithmic Complexity

- **Parsing**: O(1) per line (assuming constant regex length or JSON depth). O(N) for N lines.
- **Filtering**: O(N) where N is the number of log entries. Returns a new list (O(N) space).
- **Aggregation**: O(N) to iterate and count. Sorting keys for time-based aggregation takes O(K log K) where K is the number of time buckets.

## Extensibility

To add a new format, one simply needs to subclass `RegexLogParser` and provide a `PATTERN` and `DATE_FORMAT`, or subclass `LogParser` directly for non-regex formats (e.g., CSV, XML).
