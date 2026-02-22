# Architecture

## Overview
This library provides a high-performance streaming CSV processor capable of filtering, transforming, aggregating, and joining large datasets. It leverages Rust's safety and performance, along with `rayon` for data parallelism and `memmap2` for efficient file I/O.

## Design Principles
1.  **Streaming & Chunking**: To handle large files without loading everything into memory, the processor reads data in streams. For parallel operations, it reads a "chunk" (batch) of records (default 10,000) into memory, processes them in parallel, and then writes the results.
2.  **Parallelism**: The `rayon` crate is used to parallelize operations within a chunk. Each record in a chunk is processed concurrently.
3.  **Memory Mapping (Optional)**: For faster I/O on large files, users can enable memory-mapped I/O (`mmap`). This maps the file into the process's address space, reducing system call overhead.
4.  **Zero-Copy Optimizations**: Where possible, operations work on `&StringRecord` references. However, `csv` crate's `StringRecord` requires UTF-8 validation.

## Core Components

### `CsvProcessor`
The main entry point. It follows a Builder pattern to configure:
-   `input_path`: Source file.
-   `use_mmap`: Whether to use `memmap2`.
-   `chunk_size`: Number of records per batch for parallel processing.
-   `delimiter`, `has_headers`: CSV parsing options.

### Operations
-   **Parallel Processing (`process_parallel`)**:
    -   Reads `chunk_size` records.
    -   Uses `par_iter()` to apply a user-provided closure `F`.
    -   Collects results (maintaining order).
    -   Writes to output.
    -   Repeat until EOF.

-   **Streaming Processing (`process_stream`)**:
    -   Standard sequential read/write loop.
    -   Useful for simple tasks or strictly ordered non-parallelizable logic.

-   **Aggregation (`aggregate_parallel`)**:
    -   Map-Reduce style.
    -   `fold_op`: Applied to each record to update a thread-local accumulator.
    -   `reduce_op`: Combines accumulators from parallel threads.
    -   Chunks are reduced sequentially into a final result.

-   **Join (`join`)**:
    -   **Hash Join** implementation.
    -   The "other" file (right side) is loaded fully into an in-memory `HashMap`.
    -   The "input" file (left side) is streamed.
    -   For each record in the stream, we lookup the join key in the HashMap.
    -   If found, records are merged and written.
    -   Supports 1-to-Many joins (if right side has duplicates, all are returned).
    -   **Constraint**: The "other" file must fit in memory.

## Data Flow
```
[Disk CSV] -> [Reader / Mmap] -> [Buffer/Chunk] -> [Rayon Parallel Iter] -> [Transform Closure] -> [Result Chunk] -> [Writer] -> [Output]
```

## Error Handling
Custom `CsvError` type wraps `std::io::Error`, `csv::Error`, and processing errors, providing clear context.
