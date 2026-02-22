# Architecture

## Component Overview

The Log Aggregator CLI is designed with a modular architecture to separate ingestion, processing, and presentation.

### 1. Data Models (`src.models`)
- **`LogEntry`**: A unified dataclass representing a single log event. It normalizes fields like `timestamp`, `level`, `source`, `message`, and `trace_id` from various inputs.

### 2. Ingestion Layer (`src.sources`)
- **`LogSource` (ABC)**: Defines the contract for all log providers.
- **`FileLogSource`**:
  - Handles generic text logs using regex patterns.
  - Handles JSON logs by parsing line-by-line.
  - Automatically detects format heuristics.
- **`DockerLogSource`**:
  - Wraps the `docker logs` command via `subprocess`.
  - Parses Docker's raw output format.
- **`JournaldLogSource`**:
  - Wraps `journalctl -o json` via `subprocess`.
  - Maps systemd priority levels to standard log levels (INFO, ERROR, etc.).

### 3. Processing Layer (`src.processor`)
- **`LogProcessor`**:
  - Ingests `LogEntry` objects into a **Polars DataFrame**.
  - **Polars** was chosen for its high performance and efficient memory usage, allowing the tool to handle larger datasets than standard Python lists/dicts.
  - Provides methods for:
    - Filtering (by level, source, time, trace ID).
    - Sorting.
    - Grouping (correlation by trace ID).

### 4. Presentation Layer (`src.exporter`, `src.cli`)
- **`LogExporter`**:
  - **JSON**: Exports raw structured data.
  - **HTML**: Generates a rich report using **Jinja2** templates and Bootstrap.
- **CLI**:
  - Built with **Click**.
  - Uses **Rich** for formatted console output (tables, colors).

## Data Flow

```ascii
+-------------+      +----------------+      +------------------+
|  Log Files  | ---> | FileLogSource  | ---> |                  |
+-------------+      +----------------+      |                  |
                                             |                  |
+-------------+      +----------------+      |   LogProcessor   |
| Docker CLI  | ---> | DockerLogSource| ---> |   (Polars DF)    |
+-------------+      +----------------+      |                  |
                                             |                  |
+-------------+      +----------------+      |                  |
| Journald    | ---> | JournalLogSource| --> |                  |
+-------------+      +----------------+      +--------+---------+
                                                      |
                                             Filtering & Grouping
                                                      |
                                           +----------v----------+
                                           |                     |
                                     +-----+------+       +------+------+
                                     |  Console   |       |   Export    |
                                     |  (Rich)    |       | (JSON/HTML) |
                                     +------------+       +-------------+
```

## Design Decisions

1. **Polars for Data Handling**:
   - *Why*: Log aggregation can involve thousands of lines. Polars is significantly faster than Pandas or native Python loops for filtering and aggregation.
   - *Trade-off*: Adds a dependency with compiled extensions, but provides robustness.

2. **Subprocess Wrappers**:
   - *Why*: Using `docker` and `journalctl` commands directly via `subprocess` avoids the need for heavy, complex client libraries (like `docker-py` or systemd bindings) which can be hard to install or require root privileges to link against C libraries.
   - *Trade-off*: Requires the CLI tools to be installed and accessible in the `$PATH`.

3. **In-Memory Processing**:
   - *Why*: Simplifies deployment (no database required).
   - *Constraint*: Memory usage scales with log volume. For a CLI tool, this is usually acceptable.

4. **Jinja2 for Reporting**:
   - *Why*: clear separation of logic and presentation for HTML reports. Allows for easy styling updates without changing Python code.
