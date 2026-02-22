package validator

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestValidateWithSchema(t *testing.T) {
	tempDir := t.TempDir()
	schemaContent := `
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "foo": { "type": "string" },
    "bar": { "type": "integer" }
  },
  "required": ["foo"]
}`
	schemaPath := filepath.Join(tempDir, "schema.json")
	err := os.WriteFile(schemaPath, []byte(schemaContent), 0644)
	require.NoError(t, err)

	tests := []struct {
		name       string
		config     interface{}
		expectPass bool
		errorContains string
	}{
		{
			name: "Valid Config",
			config: map[string]interface{}{
				"foo": "hello",
				"bar": 123,
			},
			expectPass: true,
		},
		{
			name: "Missing Required Field",
			config: map[string]interface{}{
				"bar": 123,
			},
			expectPass: false,
			errorContains: "missing properties: 'foo'",
		},
		{
			name: "Wrong Type",
			config: map[string]interface{}{
				"foo": 123,
			},
			expectPass: false,
			errorContains: "expected string, but got number",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			errs, err := ValidateWithSchema(tt.config, schemaPath)
			require.NoError(t, err)

			if tt.expectPass {
				assert.Empty(t, errs)
			} else {
				assert.NotEmpty(t, errs)
				found := false
				for _, e := range errs {
					if assert.Contains(t, e, tt.errorContains) {
						found = true
						break
					}
				}
				if !found && len(errs) > 0 {
					t.Logf("Got errors: %v", errs)
				}
			}
		})
	}
}
