# Architecture

## Overview
The Log Analyzer CLI is designed as a modular pipeline that reads log files, parses them into a standard format, analyzes the data to extract metrics, and presents the results via a command-line interface.

## Components

### 1. CLI (`cli.py`)
- **Role:** Entry point for the application.
- **Responsibilities:**
  - Handles command-line arguments and options (Click).
  - Initializes the appropriate parser.
  - Orchestrates the parsing and analysis process.
  - Displays progress spinners and formatted output (Rich).

### 2. Parsers (`parsers.py`)
- **Role:** Converts raw log lines into structured `LogEntry` objects.
- **Design:** Uses an abstract base class `LogParser` with concrete implementations:
  - `JsonParser`: Uses `json.loads` for structured logs.
  - `RegexParser`: Generic regex-based parsing.
  - `ApacheParser`: Pre-configured regex for Common/Combined Log Format.
  - `NginxParser`: Pre-configured regex for Nginx logs.
- **Data Model:** `LogEntry` (Pydantic model) ensures type safety and validation.

### 3. Analyzer (`analyzer.py`)
- **Role:** Computes statistics and detects anomalies.
- **Responsibilities:**
  - Calculates error rates (4xx/5xx).
  - Computes response time percentiles (p50, p95, p99) using linear interpolation.
  - Identifies top accessed endpoints.
  - Detects anomalies based on configurable thresholds.

### 4. Data Models (`models.py`)
- **Role:** Defines the data structure for log entries.
- **Structure:**
  - `timestamp`: UTC datetime.
  - `method`: HTTP method.
  - `path`: Request path.
  - `status_code`: HTTP status code.
  - `response_size`: Size in bytes.
  - `response_time`: Duration in ms (optional).

## Data Flow

1. **Input:** User provides a log file path and format.
2. **Parsing:** The `LogParser` iterates through the file line by line (generator-based for memory efficiency).
3. **Validation:** Each line is converted to a `LogEntry`; invalid lines are skipped/logged.
4. **Analysis:** The `LogAnalyzer` processes the list of `LogEntry` objects to compute metrics.
5. **Output:** The CLI renders tables and alerts to the terminal.

## Design Decisions

- **Strict Typing:** Used Pydantic and Type Hints for robustness.
- **Generator Pattern:** Parsing yields entries one by one, though currently collected into a list for analysis (potential future optimization: streaming analysis).
- **Rich Output:** Provides a modern, readable terminal experience.
- **Extensibility:** New log formats can be added by subclassing `LogParser`.
