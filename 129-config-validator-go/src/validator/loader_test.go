package validator

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestLoadConfig(t *testing.T) {
	tempDir := t.TempDir()

	tests := []struct {
		name     string
		filename string
		content  string
		wantErr  bool
	}{
		{
			name:     "Valid JSON",
			filename: "config.json",
			content:  `{"foo": "bar", "baz": 123}`,
			wantErr:  false,
		},
		{
			name:     "Valid YAML",
			filename: "config.yaml",
			content:  "foo: bar\nbaz: 123",
			wantErr:  false,
		},
		{
			name:     "Valid TOML",
			filename: "config.toml",
			content:  "foo = \"bar\"\nbaz = 123",
			wantErr:  false,
		},
		{
			name:     "Invalid JSON",
			filename: "invalid.json",
			content:  `{"foo": "bar", "baz": }`, // Syntax error
			wantErr:  true,
		},
		{
			name:     "Invalid Extension",
			filename: "config.txt",
			content:  "some text",
			wantErr:  true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			path := filepath.Join(tempDir, tt.filename)
			err := os.WriteFile(path, []byte(tt.content), 0644)
			require.NoError(t, err)

			got, err := LoadConfig(path)
			if tt.wantErr {
				assert.Error(t, err)
			} else {
				assert.NoError(t, err)
				require.NotNil(t, got)

				// Verify content matches expected structure
				// For simplicity, we check specific fields if valid
				// JSON unmarshals to map[string]interface{}, numbers become float64 by default
				m, ok := got.(map[string]interface{})
				require.True(t, ok, "Expected map[string]interface{}")

				assert.Equal(t, "bar", m["foo"])

				// Handle number type differences (JSON/YAML unmarshal numbers differently sometimes)
				// JSON unmarshals to float64
				// TOML unmarshals to int64 for integers
				switch v := m["baz"].(type) {
				case float64:
					assert.Equal(t, float64(123), v)
				case int64:
					assert.Equal(t, int64(123), v)
				case int:
					assert.Equal(t, 123, v)
				default:
					t.Errorf("Unexpected type for 'baz': %T", v)
				}
			}
		})
	}
}

func TestLoadConfig_NestedYAML(t *testing.T) {
	tempDir := t.TempDir()
	content := `
section:
  key: value
  list:
    - item1
    - item2
`
	path := filepath.Join(tempDir, "nested.yaml")
	err := os.WriteFile(path, []byte(content), 0644)
	require.NoError(t, err)

	got, err := LoadConfig(path)
	require.NoError(t, err)

	m, ok := got.(map[string]interface{})
	require.True(t, ok)

	section, ok := m["section"].(map[string]interface{})
	require.True(t, ok, "Expected nested map to be map[string]interface{}")
	assert.Equal(t, "value", section["key"])

	list, ok := section["list"].([]interface{})
	require.True(t, ok)
	assert.Len(t, list, 2)
}
