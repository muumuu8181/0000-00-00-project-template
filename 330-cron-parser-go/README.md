# Cron Parser (Go)

A standard Cron expression parser and scheduler written in Go.
Supports standard 5-field and 6-field (with seconds) cron expressions.

## Features

- Parse standard 5-field cron expressions (`minute hour dom month dow`).
- Parse 6-field cron expressions (`second minute hour dom month dow`).
- Compute `Next` and `Prev` occurrences from a given time.
- Describe cron expressions in plain English.
- Supports ranges (`1-5`), steps (`*/5`, `1-10/2`), lists (`1,2,5`), and asterisks (`*`).
- Strict validation.

## Installation

```bash
go get github.com/jules/330-cron-parser-go
```

## Usage

```go
package main

import (
    "fmt"
    "time"
    "github.com/jules/330-cron-parser-go/src"
)

func main() {
    // Parse a cron expression
    expr := "*/15 * * * *" // Every 15 minutes
    c, err := cron.Parse(expr)
    if err != nil {
        panic(err)
    }

    // Get next occurrence
    now := time.Now()
    next := c.Next(now)
    fmt.Printf("Next run: %v\n", next)

    // Get previous occurrence
    prev := c.Prev(now)
    fmt.Printf("Prev run: %v\n", prev)

    // Describe
    desc := c.Describe()
    fmt.Printf("Description: %s\n", desc)
}
```

## API

### `func Parse(expr string) (*Expression, error)`
Parses a cron expression string. Returns an `*Expression` or error.

### `func (e *Expression) Next(t time.Time) time.Time`
Returns the next scheduled time strictly after `t`.

### `func (e *Expression) Prev(t time.Time) time.Time`
Returns the previous scheduled time strictly before `t`.

### `func (e *Expression) Describe() string`
Returns a human-readable description of the schedule.

## License

MIT
