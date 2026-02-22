package validator

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestRunValidation(t *testing.T) {
	tempDir := t.TempDir()

	configContent := `
dev:
  app_name: dev-app
  port: 8080
prod:
  app_name: prod-app
  port: 80
invalid:
  app_name: ""
  port: 99999
`
	configPath := filepath.Join(tempDir, "config.yaml")
	require.NoError(t, os.WriteFile(configPath, []byte(configContent), 0644))

	schemaContent := `
{
  "type": "object",
  "properties": {
    "app_name": { "type": "string", "minLength": 1 },
    "port": { "type": "integer", "maximum": 65535 }
  },
  "required": ["app_name", "port"]
}`
	schemaPath := filepath.Join(tempDir, "schema.json")
	require.NoError(t, os.WriteFile(schemaPath, []byte(schemaContent), 0644))

	tests := []struct {
		name          string
		opts          ValidateOptions
		expectError   bool
		expectInvalid bool
	}{
		{
			name: "Profile Dev Schema Valid",
			opts: ValidateOptions{
				ConfigPath: configPath,
				SchemaPath: schemaPath,
				Profile:    "dev",
			},
			expectError:   false,
			expectInvalid: false,
		},
		{
			name: "Profile Invalid Schema Fail",
			opts: ValidateOptions{
				ConfigPath: configPath,
				SchemaPath: schemaPath,
				Profile:    "invalid",
			},
			expectError:   false,
			expectInvalid: true,
		},
		{
			name: "Profile Not Found",
			opts: ValidateOptions{
				ConfigPath: configPath,
				SchemaPath: schemaPath,
				Profile:    "missing",
			},
			expectError: true, // Should fail to find profile
		},
		{
			name: "Struct Validator Valid",
			opts: ValidateOptions{
				ConfigPath:    configPath,
				ValidatorName: "example-config",
				Profile:       "dev",
			},
			expectError:   false,
			expectInvalid: false,
		},
		{
			name: "Struct Validator Invalid",
			opts: ValidateOptions{
				ConfigPath:    configPath,
				ValidatorName: "example-config",
				Profile:       "invalid",
			},
			expectError:   false,
			expectInvalid: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			errs, err := RunValidation(tt.opts)
			if tt.expectError {
				assert.Error(t, err)
			} else {
				assert.NoError(t, err)
				if tt.expectInvalid {
					assert.NotEmpty(t, errs)
				} else {
					assert.Empty(t, errs)
				}
			}
		})
	}
}
