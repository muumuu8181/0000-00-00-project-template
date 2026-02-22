# Code Metrics CLI Architecture

This document describes the high-level architecture and design decisions of the Code Metrics CLI tool.

## Overview

The tool follows a layered architecture with clear separation of concerns:
1.  **CLI Layer:** Handles user input and orchestration.
2.  **Analyzer Layer:** Parses code and extracts metrics.
3.  **Metrics Layer:** Defines the data models.
4.  **Reporter Layer:** Formats and displays the results.

## Component Diagram

```
+----------------+
|    CLI (Click) |  Entry point, argument parsing
+-------+--------+
        |
        v
+-------+--------+
|    Analyzer    |  Orchestrates analysis per file
+-------+--------+
        |
        +-----------------------+
        |                       |
        v                       v
+-------+--------+      +-------+--------+
| PythonAnalyzer |      | TreeSitterAnalyzer |
|     (AST)      |      | (JS, TS, Go)       |
+----------------+      +----------------+
        |                       |
        v                       v
+-------+--------+      +-------+--------+
|   AST (Python) |      |   Tree-sitter  |
+----------------+      +----------------+
        ^                       ^
        |                       |
        +-------+-------+-------+
                |
                v
        +-------+--------+
        |  FileMetrics   |  Data Transfer Object
        +-------+--------+
                |
                v
        +-------+--------+
        |    Reporter    |  Table rendering (Rich)
        +----------------+
```

## Core Components

### 1. `src/cli.py`
- Uses `Click` for command-line interface.
- Recursively traverses directories using `os.walk`.
- Filters files based on extension and exclusion patterns.
- Instantiates analyzers.
- Aggregates results into a list of `FileMetrics`.
- Delegates rendering to `Reporter`.

### 2. Analyzers (`src/analyzers/`)
- **Base Class (`LanguageAnalyzer`):** Defines the contract (`analyze(path) -> FileMetrics`).
- **`PythonAnalyzer`:**
    - Uses Python's built-in `ast` module.
    - Calculates complexity by counting control flow nodes (`If`, `For`, `While`, `ExceptHandler`, `BoolOp`).
    - Uses `tokenize` for accurate comment counting.
- **`TreeSitterAnalyzer`:**
    - Uses `tree-sitter` for robust parsing of multiple languages.
    - Uses specific language grammars (JS, TS, Go).
    - Implements tree traversal to count complexity nodes, imports, and comments based on language-specific node types.

### 3. Models (`src/models.py`)
- **`FileMetrics`:** A simple dataclass holding all calculated metrics for a file (LOC, Complexity, etc.). Include error field for handling failures gracefully.

### 4. Reporter (`src/reporter.py`)
- Uses `Rich` library to render a beautiful console table.
- Handles formatting (e.g., percentages, alignment).

## Design Decisions

### Why Tree-sitter?
- **Robustness:** Handles syntax errors gracefully.
- **Performance:** Very fast incremental parsing (though we parse whole files here).
- **Polyglot:** Unified API for many languages.
- **Querying:** Allows finding nodes efficiently.

### Why `ast` for Python?
- **Standard Library:** No external dependency for basic Python analysis.
- **Pythonic:** Easier to work with for Python-specific constructs.
- **Requirement:** Explicitly requested in the prompt.

### Complexity Calculation
- We use a simplified Cyclomatic Complexity model:
  - Base complexity = 1.
  - +1 for each branching construct (`if`, `for`, `while`, `case`, `catch`, `&&`, `||`).
  - This approximates McCabe's complexity.

### Error Handling
- Analyzers catch exceptions and return a `FileMetrics` object with an error message.
- This ensures one bad file doesn't crash the entire analysis.
- The reporter displays errors appropriately.

## Future Improvements
- **Parallel Processing:** Use `multiprocessing` for analyzing large codebases.
- **More Metrics:** Halstead metrics, Maintainability Index.
- **More Languages:** Add support for Rust, Java, C++, etc. via `tree-sitter`.
- **JSON Output:** Add `--json` flag for machine-readable output.
