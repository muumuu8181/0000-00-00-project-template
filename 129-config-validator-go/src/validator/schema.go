package validator

import (
	"fmt"
	"path/filepath"

	"github.com/santhosh-tekuri/jsonschema/v5"
)

// ValidateWithSchema validates the config against the schema at schemaPath.
// It returns a list of validation error messages. If the list is empty, validation passed.
// It returns an error if the schema itself cannot be compiled or other system errors occur.
func ValidateWithSchema(config interface{}, schemaPath string) ([]string, error) {
	compiler := jsonschema.NewCompiler()
	compiler.Draft = jsonschema.Draft2020

	// Ensure absolute path for schema to avoid ambiguity
	absPath, err := filepath.Abs(schemaPath)
	if err != nil {
		return nil, fmt.Errorf("failed to get absolute path for schema: %w", err)
	}

	// jsonschema expects a URI. On Windows this might be tricky, but on Linux simply passing path often works
	// or prepending file://. Let's try passing the absolute path first.
	// If it fails, we might need to Convert to file URL.
	// Actually, jsonschema.Compile(path) works if it can open the file.

	schema, err := compiler.Compile(absPath)
	if err != nil {
		return nil, fmt.Errorf("failed to compile schema %s: %w", schemaPath, err)
	}

	if err := schema.Validate(config); err != nil {
		if ve, ok := err.(*jsonschema.ValidationError); ok {
			return flattenValidationErrors(ve), nil
		}
		return nil, err
	}

	return nil, nil
}

func flattenValidationErrors(ve *jsonschema.ValidationError) []string {
	var errors []string

	// If it's a leaf node error (no causes), or if it has a specific message but we want to see causes too.
	// Usually causes contain the specific field errors.
	if len(ve.Causes) == 0 {
		location := ve.InstanceLocation
		if location == "" {
			location = "(root)"
		}
		msg := fmt.Sprintf("%s: %s", location, ve.Message)
		errors = append(errors, msg)
	} else {
		for _, c := range ve.Causes {
			errors = append(errors, flattenValidationErrors(c)...)
		}
	}
	return errors
}
