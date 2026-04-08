# Architecture

## Overview
This tool analyzes a Git repository and generates statistical insights. It is designed with a layered architecture to separate domain logic, data processing, and user interface.

## Components

### 1. CLI (Command Line Interface)
- **Role:** Entry point for the application.
- **Tech:** `cobra`
- **Responsibilities:**
  - Parse command-line arguments and flags (`--format`, `--since`, `--until`).
  - Validate inputs.
  - Invoke the Analyzer.
  - Invoke the Output Formatter.

### 2. Analyzer (Core Domain)
- **Role:** Business logic for repository analysis.
- **Tech:** `go-git`
- **Responsibilities:**
  - Open and traverse the Git repository.
  - Iterate through commit history.
  - Calculate statistics:
    - **Commit Frequency:** Grouped by author and date.
    - **File Churn:** Count of modifications per file.
    - **Hotspots:** Most frequently changed files.
    - **Line Changes:** Added and deleted lines over time.
  - Return a structured `Stats` object.

### 3. Output Formatter
- **Role:** Present data to the user.
- **Responsibilities:**
  - **JSON:** standard `encoding/json` serialization for machine readability.
  - **Table:** `olekukonko/tablewriter` for human-readable terminal output.

## Data Flow

```ascii
+-------------------+      +-------------------+      +-------------------+
|     User Input    | ---> |     CLI (Root)    | ---> |      Analyzer     |
| (Args, Flags)     |      | (src/cmd/root.go) |      | (src/stats/...)   |
+-------------------+      +-------------------+      +-------------------+
                                                          |
                                                          | (Reads Repo)
                                                          v
                                                  +-------------------+
                                                  |   Git Repository  |
                                                  | (via go-git/fs)   |
                                                  +-------------------+
                                                          |
                                                          | (Returns Stats Struct)
                                                          v
+-------------------+      +-------------------+      +-------------------+
|  Output (Stdout)  | <--- |  Output Formatter | <--- |     CLI (Root)    |
| (JSON / Table)    |      | (src/output/...)  |      |                   |
+-------------------+      +-------------------+      +-------------------+
```

## Design Decisions
- **`go-git`**: Chosen over shelling out to `git` for portability and performance (no external dependency).
- **In-Memory Analysis**: For smaller repos, we can hold stats in memory. For very large repos, we might need optimization, but the current scope assumes memory fits.
- **Strict Typing**: Go's type system is used to ensure data integrity throughout the pipeline.
