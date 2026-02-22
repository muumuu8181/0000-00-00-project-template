# Architecture

## Overview

The CSV Diff Reporter uses DuckDB for efficient data loading and processing, combined with Pandas for DataFrame operations and reporting. The application is built using a clean, modular structure.

## Components

The system consists of the following components:

- **cli.py**: The Typer application that handles user input and orchestrates the process.
- **core.py**: Contains the core logic for loading CSVs (`CsvLoader`) and computing diffs (`DiffEngine`).
    - **CsvLoader**: Uses DuckDB's `read_csv_auto` to efficiently ingest data.
    - **DiffEngine**: Performs strict key-based diffing (Added/Removed/Changed) and fuzzy matching (Jaro-Winkler).
- **report.py**: Handles the formatting of results into various outputs (Rich Table, JSON, Markdown, HTML).

## Design Flow

1.  **Initialization**: CLI initializes DuckDB connection (in-memory).
2.  **Loading**: `CsvLoader` reads both CSV files into temporary DuckDB tables (`table1`, `table2`).
3.  **Strict Diff**: `DiffEngine` executes SQL queries to identify:
    -   Rows present in `table2` but not `table1` (Added).
    -   Rows present in `table1` but not `table2` (Removed).
    -   Rows present in both but with differing values (Changed).
4.  **Fuzzy Matching (Optional)**: If enabled, `DiffEngine` compares remaining keys from Added/Removed sets using `jaro_winkler_similarity`.
    -   Matches exceeding the threshold are moved to a `Fuzzy` category.
5.  **Reporting**: `DiffResult` object containing all DataFrames is passed to `generate_report`, which renders the requested format.
6.  **Output**: Result is printed to stdout or saved to a file.

## Key Decisions

-   **DuckDB**: Chosen for its speed and SQL capabilities, especially useful for large CSVs and complex joins/diff logic.
-   **Pandas**: Used for handling the result sets and formatting, as the volume of *differences* is typically smaller than the full dataset.
-   **Typer & Rich**: Provide a modern, user-friendly CLI experience.
-   **Strict Typing**: Ensures code robustness and maintainability.
