# Architecture

## Overview

The CSV Processor uses a **Pipeline / Iterator Pattern** to process CSV data in a streaming fashion. This allows for memory-efficient processing of arbitrarily large files, provided the operations themselves do not require holding large amounts of data.

## Core Concepts

### Processor

The `Processor` struct wraps an `Iterator` interface. It provides a fluent API for chaining operations.

### Iterator Interface

```go
type Iterator interface {
    Next() ([]string, error)
    Headers() []string
}
```

Implementations of `Iterator` include:
- `csvIterator`: Reads from `encoding/csv.Reader`.
- `filterIterator`: Wraps another iterator and skips rows based on a predicate.
- `mapIterator`: Wraps another iterator and transforms rows.
- `joinIterator`: Performs a Hash Join.

### Streaming Pipeline

Operations like `Filter` and `Map` are lazy. They return a new `Processor` that wraps the previous iterator. No data is processed until `Write` (or `Reduce`) pulls data from the end of the pipeline.

**Memory Complexity**: O(1) per row for linear operations (Filter, Map).
**Time Complexity**: O(N) where N is the number of rows.

## Join Algorithm

The `Join` operation implements a **Hash Join**.

1.  **Build Phase**: The "right" side `Processor` is fully consumed and loaded into an in-memory Hash Map (`map[string][][]string`). This supports duplicate keys on the right side.
2.  **Probe Phase**: The "left" side `Processor` is streamed row-by-row. For each row, the join key is looked up in the Hash Map.
3.  **Merge**: If matches are found, the left row is merged with each matching right row (Cartesian product for duplicate keys).

**Memory Complexity**: O(M) where M is the size of the *right* dataset.
**Time Complexity**: O(N + M) roughly, assuming O(1) hash map lookups.

**Trade-off**: The right side must fit in memory. The left side can be arbitrarily large. Users should join `Large.Join(Small, ...)` for optimal performance.

## Aggregation

`Reduce` is a terminal operation that consumes the entire stream and returns a single value.

**Memory Complexity**: O(1) (assuming the accumulator is small).
**Time Complexity**: O(N).
