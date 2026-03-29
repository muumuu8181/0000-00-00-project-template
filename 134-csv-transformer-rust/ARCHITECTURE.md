# Architecture

## Overview

The `csv-transformer` is a high-performance command-line tool for manipulating CSV files. It is designed to handle large files efficiently by using a streaming approach for transformations and a memory-efficient strategy for joins.

## Design Goals

1.  **Performance**: Minimize memory allocation and copy overhead.
2.  **Streaming**: Process files larger than RAM whenever possible.
3.  **Simplicity**: Clear separation of concerns between CLI, core logic, and IO.

## Component Diagram

```ascii
+----------------+      +------------------+      +-------------------+
|   CLI (Clap)   | ---> |   Configuration  | ---> |   Transformer     |
+----------------+      +------------------+      +-------------------+
                                                          |
                                                          v
                                                  +----------------+
                                                  |  CSV Reader    |
                                                  +----------------+
                                                          |
                                                          v
                                                +--------------------+
                                                | Streaming Pipeline |
                                                |  - Filter          |
                                                |  - Select          |
                                                |  - Rename          |
                                                +--------------------+
                                                          |
                                                          v
                                                  +----------------+
                                                  |   CSV Writer   |
                                                  +----------------+
```

## Core Components

### 1. `src/main.rs` (CLI)
- Handles command-line argument parsing using `clap`.
- Validates inputs (file existence, column specifications).
- Configures the `Transformer` or `Joiner` based on user input.

### 2. `src/processor.rs` (Transformation Logic)
- **Transformer Trait**: Defines the interface for any transformation step.
- **Filter**: Checks row values against a predicate.
- **Select**: Reorders or drops columns.
- **Rename**: Changes column headers.
- **Streaming Execution**: The pipeline processes one record at a time, reading from the source and writing to the sink immediately.

### 3. `src/join.rs` (Join Logic)
- **HashJoin Strategy**:
    - **Build Phase**: Loads the smaller of the two files (or the "right" file if unspecified) into an in-memory `HashMap`.
        - Key: Join column value.
        - Value: Entire row (or selected columns).
    - **Probe Phase**: Streams the other file ("left" file). For each row, looks up the key in the `HashMap`.
    - **Result**: Merges rows and writes to output.
- **Memory Consideration**: This requires $O(M)$ memory where $M$ is the size of the smaller table. The larger table $N$ is streamed ($O(1)$ memory).

### 4. `src/errors.rs`
- Centralized error handling using `thiserror`.
- Differentiates between IO errors, CSV parsing errors, and invalid user configurations (e.g., column not found).

## Data Flow

1.  **Initialization**: CLI parses args and sets up the pipeline configuration.
2.  **Header Processing**:
    - Reader reads the header.
    - Transformations are applied to the header (e.g., Rename, Select).
    - Writer writes the new header.
3.  **Record Processing Loop**:
    - Reader yields a `StringRecord`.
    - `Filter` evaluates the record. If false, skip.
    - `Select` constructs a new record with only requested fields.
    - Writer serializes the record to the output stream.

## Key Design Decisions

- **Why `csv` crate?**: It's the standard, highly optimized Rust CSV parser.
- **Why Streaming?**: To support multi-gigabyte files on machines with limited RAM.
- **Why HashJoin?**: Sort-Merge join requires external sorting which is complex to implement robustly. HashJoin is a good trade-off if at least one file fits in memory.
- **Error Handling**: `anyhow` for the top-level application to handle arbitrary errors, `thiserror` for library-level structured errors.

## Future Improvements

- **Parallel Processing**: Use `rayon` to process chunks of records in parallel for CPU-intensive transformations (e.g., regex filtering).
- **External Sort-Merge Join**: For joining two massive files where neither fits in RAM.
