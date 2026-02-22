# Streaming CSV Processor (Go)

A memory-efficient, streaming CSV processing library for Go.

## Features

- **Streaming Processing**: Reads and writes CSV data row-by-row, keeping memory usage low for linear operations.
- **Filtering**: Filter rows based on custom predicates.
- **Transformation**: Map/Transform rows and update headers.
- **Aggregation**: Reduce/Aggregate data into a single result.
- **Joins**: Hash Join support for combining two CSV streams (loads the right-side dataset into memory).
- **Fluent API**: Chain operations easily.

## Installation

```bash
go get github.com/generic/362-csv-processor-go
```

## Usage

### Basic Example

```go
package main

import (
    "os"
    "strings"
    "github.com/generic/362-csv-processor-go/src/csvproc"
)

func main() {
    input := `id,name,age
1,Alice,30
2,Bob,25
3,Charlie,35`

    // Create a processor
    proc, err := csvproc.NewProcessor(strings.NewReader(input))
    if err != nil {
        panic(err)
    }

    // Filter and Map
    proc = proc.Filter(func(row []string) bool {
        return row[2] > "25"
    }).Map(func(row []string) []string {
        row[1] = strings.ToUpper(row[1])
        return row
    })

    // Write to Stdout
    if err := proc.Write(os.Stdout); err != nil {
        panic(err)
    }
}
```

### Joining Two CSVs

```go
left, _ := csvproc.NewProcessor(leftReader)
right, _ := csvproc.NewProcessor(rightReader)

// Join on column index 0 for both
// Note: 'right' is loaded into memory. 'left' is streamed.
joined, err := left.Join(right, 0, 0)
if err != nil {
    panic(err)
}

joined.Write(os.Stdout)
```

## API

### `NewProcessor(r io.Reader) (*Processor, error)`
Creates a new processor from an `io.Reader`. Assumes the first row is the header.

### `func (p *Processor) Filter(predicate func([]string) bool) *Processor`
Filters rows. Returns a new Processor.

### `func (p *Processor) Map(transform func([]string) []string) *Processor`
Transforms rows. Returns a new Processor. Use `SetHeaders` if column structure changes.

### `func (p *Processor) Reduce(initial interface{}, reducer func(interface{}, []string) interface{}) (interface{}, error)`
Aggregates the stream into a single value. Consumes the stream.

### `func (p *Processor) Join(right *Processor, leftKeyIdx, rightKeyIdx int) (*Processor, error)`
Performs an Inner Hash Join. Loads `right` into memory.

### `func (p *Processor) SetHeaders(headers []string) *Processor`
Updates the headers for the output.

### `func (p *Processor) Write(w io.Writer) error`
Writes the processed CSV to `w`.

## License

MIT
