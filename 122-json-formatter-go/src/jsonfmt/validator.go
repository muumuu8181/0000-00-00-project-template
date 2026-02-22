package jsonfmt

import (
	"encoding/json"
	"fmt"
	"strings"

	"github.com/xeipuuv/gojsonschema"
)

// Validate checks if the input is valid JSON.
func Validate(input []byte) error {
	if len(input) == 0 {
		return fmt.Errorf("input is empty")
	}
	if !json.Valid(input) {
		return fmt.Errorf("invalid json syntax")
	}
	return nil
}

// ValidateSchema checks if the input JSON conforms to the given JSON schema.
func ValidateSchema(input []byte, schema []byte) error {
	if err := Validate(input); err != nil {
		return err
	}
	if err := Validate(schema); err != nil {
		return fmt.Errorf("invalid schema json: %w", err)
	}

	schemaLoader := gojsonschema.NewBytesLoader(schema)
	documentLoader := gojsonschema.NewBytesLoader(input)

	result, err := gojsonschema.Validate(schemaLoader, documentLoader)
	if err != nil {
		return fmt.Errorf("failed to validate schema: %w", err)
	}

	if result.Valid() {
		return nil
	}

	var errMsgs []string
	for _, desc := range result.Errors() {
		errMsgs = append(errMsgs, desc.String())
	}
	return fmt.Errorf("schema validation failed:\n%s", strings.Join(errMsgs, "\n"))
}
