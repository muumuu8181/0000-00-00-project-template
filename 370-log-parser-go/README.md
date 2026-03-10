# Go Log Parser Library

A robust and flexible log parsing library for Go, supporting Apache, Nginx, JSON, and custom regex formats. Designed for high-performance streaming, filtering, and aggregation of large log files.

## Features

- **Multiple Formats**: Built-in support for Apache Common, Apache Combined, Nginx, and JSON logs.
- **Custom Parsing**: easily define custom regex patterns with named groups.
- **Streaming**: Process large log files line-by-line using `bufio` and Go channels, ensuring low memory footprint.
- **Filtering**: Filter log streams based on custom predicates (e.g., specific status codes, time ranges).
- **Aggregation**: Aggregate data (e.g., count requests by IP, status code distribution).
- **Type Safety**: Strongly typed `LogEntry` structure with common fields (Timestamp, Level, Message) and a flexible generic map.

## Installation

```bash
go get github.com/start-here/370-log-parser-go
```

## Usage

### 1. Parsing a Single Line

```go
package main

import (
	"fmt"
	"log"

	"github.com/start-here/370-log-parser-go/src" // Import path may vary based on your structure
)

func main() {
	// Parse an Apache Combined log line
	parser, err := logparser.NewApacheCombinedParser()
	if err != nil {
		log.Fatal(err)
	}

	line := `127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326 "http://www.example.com/start.html" "Mozilla/4.08 [en] (Win98; I ;Nav)"`
	entry, err := parser.Parse(line)
	if err != nil {
		log.Fatal(err)
	}

	fmt.Printf("Time: %s\n", entry.Timestamp)
	fmt.Printf("Request: %s\n", entry.Fields["request"])
	fmt.Printf("Status: %s\n", entry.Fields["status"])
}
```

### 2. Streaming from a File

```go
package main

import (
	"fmt"
	"os"

	"github.com/start-here/370-log-parser-go/src"
)

func main() {
	file, _ := os.Open("access.log")
	defer file.Close()

	parser, _ := logparser.NewNginxParser()
	stream := logparser.Stream(file, parser)

	for result := range stream {
		if result.Error != nil {
			fmt.Println("Error:", result.Error)
			continue
		}
		fmt.Println("Processed:", result.Entry.Timestamp, result.Entry.Message)
	}
}
```

### 3. Filtering and Aggregation

```go
package main

import (
	"fmt"
	"strings"
	"os"

	"github.com/start-here/370-log-parser-go/src"
)

func main() {
	// ... (setup parser and stream) ...
    file, _ := os.Open("access.log")
    parser, _ := logparser.NewApacheCommonParser()
    stream := logparser.Stream(file, parser)

	// Filter: Keep only 404 errors
	filteredStream := logparser.Filter(stream, func(e *logparser.LogEntry) bool {
		status, ok := e.Fields["status"].(string)
		return ok && status == "404"
	})

	// Aggregate: Count by Remote Address
	aggregator := logparser.NewFieldCountAggregator("remote_addr")

	for res := range filteredStream {
		if res.Error == nil {
			aggregator.Add(res.Entry)
		}
	}

	// Print results
	counts := aggregator.Result().(map[string]int64)
	for ip, count := range counts {
		fmt.Printf("IP: %s, 404 Count: %d\n", ip, count)
	}
}
```

## API Reference

### Parsers
- `NewRegexParser(pattern, timeFormat, timeField)`
- `NewJSONParser(timeField, timeFormat)`
- `NewApacheCommonParser()`
- `NewApacheCombinedParser()`
- `NewNginxParser()`

### Operations
- `Stream(io.Reader, Parser) <-chan ParseResult`
- `Filter(<-chan ParseResult, FilterFunc) <-chan ParseResult`
- `Aggregator` interface (implementations: `CountAggregator`, `FieldCountAggregator`)

## License

MIT
