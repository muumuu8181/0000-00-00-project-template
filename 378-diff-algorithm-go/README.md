# 378-diff-algorithm-go

A Go library implementing the Myers difference algorithm. It supports line-level and character-level diffs, Unified Diff output generation, and patch application.

## Features

- **Myers Diff Algorithm**: An O(ND) algorithm to find the shortest edit script (SES).
- **Generic Support**: Can diff slices of any comparable type (strings, runes, ints, etc.).
- **Unified Diff**: Generates standard unified diff format (compatible with `patch`).
- **Patch Application**: Applies unified diff patches to text.
- **No External Dependencies**: Uses only the Go standard library.

## Installation

```bash
go get github.com/generic/378-diff-algorithm-go
```

## Usage

### Line-Level Diff

```go
package main

import (
	"fmt"
	"github.com/generic/378-diff-algorithm-go/src/diff"
)

func main() {
	src := []string{"Line 1", "Line 2", "Line 3"}
	dst := []string{"Line 1", "Modified Line 2", "Line 3"}

	edits := diff.DiffLines(src, dst)

	for _, edit := range edits {
		fmt.Printf("Op: %v, Val: %s\n", edit.Op, edit.Val)
	}
}
```

### Character-Level Diff

```go
edits := diff.DiffChars("ABC", "ACD")
// Result: Equal A, Delete B, Equal C, Insert D
```

### Create and Apply Patch

```go
src := []string{"A", "B", "C"}
dst := []string{"A", "C", "D"}

// Create Unified Diff Patch
patch, err := diff.CreatePatch("a.txt", "b.txt", src, dst, 3)
if err != nil {
	panic(err)
}
fmt.Println(patch)
// Output:
// --- a.txt
// +++ b.txt
// @@ -1,3 +1,3 @@
//  A
// -B
//  C
// +D

// Apply Patch
result, err := diff.Apply(src, patch)
if err != nil {
	panic(err)
}
// result is []string{"A", "C", "D"}
```

## API

### `func Diff[T comparable](src, dst []T) []Edit[T]`
Computes the Shortest Edit Script between two sequences.

### `func DiffLines(src, dst []string) []Edit[string]`
Helper for diffing lines of text.

### `func DiffChars(src, dst string) []Edit[rune]`
Helper for diffing characters in strings.

### `func CreatePatch(srcName, dstName string, src, dst []string, contextLines int) (string, error)`
Generates a Unified Diff string with specified context lines.

### `func Apply(original []string, patch string) ([]string, error)`
Applies a Unified Diff patch to the original content. Enforces strict context matching.

## License

MIT
