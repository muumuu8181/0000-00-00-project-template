# Architecture

This document describes the design and implementation details of the `372-log-parser-ts` library.

## Core Components

The system is designed around two main components:

1.  **Parsers (`LogParser` interface)**: Responsible for converting a raw log line (string) into a structured `LogEntry` object.
2.  **Processor (`LogProcessor` class)**: Responsible for reading input (stream/file), orchestrating parsing, and applying transformations (filter/map/aggregate).

### Data Flow

```
Input (Stream/File) -> Readline (Line-by-Line) -> Parser -> Filter -> Map -> Output (AsyncIterator/Array/Aggregated Value)
```

The entire pipeline is built on top of Node.js async iterators (`Symbol.asyncIterator`), allowing for memory-efficient processing of large files without loading everything into RAM.

## Detailed Design

### 1. Log Parsing

-   **Interface**: `LogParser { parse(line: string): LogEntry | null }`
-   **Implementations**:
    -   `JsonLogParser`: Uses `JSON.parse` with try-catch.
    -   `RegexLogParser`: Uses `RegExp.exec`. Supports named capture groups and positional field mapping.
    -   `CombinedLogParser` / `CommonLogParser`: Extend `RegexLogParser` with standard patterns.

### 2. Stream Processing

-   **Readline**: Node.js `readline` module is used to read input line-by-line efficiently.
-   **Chaining**: The `LogProcessor` stores an array of filter and mapper functions. During iteration, each line is passed through the chain.
    -   If a filter returns `false`, the entry is skipped immediately.
    -   Mappers transform the entry in place (conceptually).
-   **Efficiency**: The processor yields entries one by one. Functions like `collect()` consume the iterator fully, while `aggregate()` reduces it.

## Complexity Analysis

-   **Time Complexity**: O(N * L), where N is the number of lines and L is the average line length (parsing cost). The overhead of the processor is constant per line.
-   **Space Complexity**: O(1) for streaming operations (e.g., `aggregate`, `for await...of`). Only the current line and entry are held in memory. `collect()` has O(N) space complexity as it buffers all entries.

## Extensibility

-   New parsers can be added by implementing the `LogParser` interface.
-   New processing steps can be added to the `LogProcessor` (e.g., `limit`, `skip`) easily by extending the class or the iterator loop.
