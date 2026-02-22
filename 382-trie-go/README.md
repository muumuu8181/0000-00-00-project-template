# 382-trie-go

A high-performance, generic Compressed Radix Trie (Patricia Trie) implementation in Go.

## Features

- **Generic**: Works with any data type (`Trie[int]`, `Trie[string]`, `Trie[MyStruct]`).
- **Compressed**: Uses path compression to reduce memory usage and lookup depth.
- **Operations**:
  - `Insert`: Add or update a key-value pair.
  - `Get`: Retrieve a value by key.
  - `Delete`: Remove a key (with automatic compression).
  - `Autocomplete`: Find all keys with a given prefix.
  - `Walk`: Iterate over the trie with a callback function.
- **JSON Support**: Serializable to/from JSON.

## Installation

```bash
go get github.com/generic/trie/src
```

## Usage

```go
package main

import (
	"fmt"
	"github.com/generic/trie/src"
)

func main() {
	// Create a new trie for storing integers
	tr := trie.New[int]()

	// Insert
	tr.Insert("apple", 1)
	tr.Insert("apply", 2)
	tr.Insert("banana", 3)

	// Get
	if val, ok := tr.Get("apple"); ok {
		fmt.Printf("apple: %d\n", val) // apple: 1
	}

	// Autocomplete
	results := tr.Autocomplete("app")
	fmt.Printf("Autocomplete 'app': %v\n", results) // [apple apply]

	// Walk (iterate)
	tr.Walk("ban", func(key string, val int) bool {
		fmt.Printf("Walk key: %s, val: %d\n", key, val)
		return true // Continue iteration
	})

	// Delete
	deleted := tr.Delete("apply")
	fmt.Printf("Deleted 'apply': %v\n", deleted)
}
```

## Testing

Run tests with `go test`:

```bash
make test
```

## License

MIT
