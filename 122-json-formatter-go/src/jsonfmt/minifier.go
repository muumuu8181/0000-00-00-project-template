package jsonfmt

import (
	"bytes"
	"encoding/json"
	"fmt"
)

// Minify takes a JSON byte slice and returns a compacted JSON byte slice.
func Minify(input []byte) ([]byte, error) {
	if len(input) == 0 {
		return nil, fmt.Errorf("input is empty")
	}

	if !json.Valid(input) {
		return nil, fmt.Errorf("invalid json input")
	}

	var out bytes.Buffer
	err := json.Compact(&out, input)
	if err != nil {
		return nil, fmt.Errorf("failed to minify json: %w", err)
	}
	return out.Bytes(), nil
}
