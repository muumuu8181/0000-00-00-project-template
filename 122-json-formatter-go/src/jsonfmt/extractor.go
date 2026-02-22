package jsonfmt

import (
	"bytes"
	"encoding/json"
	"fmt"
	"strconv"
	"strings"
)

// Extract returns the JSON fragment at the specified dot-notation path.
// E.g. "a.b.0"
func Extract(input []byte, path string) ([]byte, error) {
	if path == "" {
		return input, nil
	}

	var data interface{}
	// Use UseNumber to preserve large integers
	d := json.NewDecoder(bytes.NewReader(input))
	d.UseNumber()
	if err := d.Decode(&data); err != nil {
		return nil, fmt.Errorf("invalid json: %w", err)
	}

	parts := strings.Split(path, ".")
	current := data

	for _, part := range parts {
		if part == "" {
			continue
		}

		switch v := current.(type) {
		case map[string]interface{}:
			val, ok := v[part]
			if !ok {
				return nil, fmt.Errorf("key not found: %s", part)
			}
			current = val
		case []interface{}:
			idx, err := strconv.Atoi(part)
			if err != nil {
				return nil, fmt.Errorf("array index must be integer, got: %s", part)
			}
			if idx < 0 || idx >= len(v) {
				return nil, fmt.Errorf("index out of bounds: %d", idx)
			}
			current = v[idx]
		default:
			return nil, fmt.Errorf("cannot traverse into %T", current)
		}
	}

	return json.Marshal(current)
}
