package jsonfmt

import (
	"bytes"
	"encoding/json"
	"fmt"
)

// Format takes a JSON byte slice and returns a formatted JSON byte slice.
// If indent is empty, it defaults to two spaces.
func Format(input []byte, indent string) ([]byte, error) {
	if len(input) == 0 {
		return nil, fmt.Errorf("input is empty")
	}
	if indent == "" {
		indent = "  "
	}

	// Validate JSON first to ensure we don't return partial output or panic
	if !json.Valid(input) {
		return nil, fmt.Errorf("invalid json input")
	}

	var out bytes.Buffer
	err := json.Indent(&out, input, "", indent)
	if err != nil {
		return nil, fmt.Errorf("failed to format json: %w", err)
	}
	return out.Bytes(), nil
}
