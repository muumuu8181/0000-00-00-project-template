package tests

import (
	"os"
	"os/exec"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

var binaryPath string

func TestMain(m *testing.M) {
	// Build the binary to a temporary location
	tempDir, err := os.MkdirTemp("", "validator-test")
	if err != nil {
		panic(err)
	}
	defer os.RemoveAll(tempDir)

	binaryPath = filepath.Join(tempDir, "config-validator")

	// We assume we are running from 129-config-validator-go/tests
	sourcePath := filepath.Join("..", "src", "main.go")

	// Ensure we build from the module root context to resolve dependencies correctly
	cmd := exec.Command("go", "build", "-o", binaryPath, sourcePath)
	// cmd.Dir = ".." // Build from root? No, source path is relative.
	// But `go build` needs to find go.mod. If we are in tests/, go.mod is in ../.
	// It's safer to run the build command from the root directory.

	wd, _ := os.Getwd()
	projectRoot := filepath.Dir(wd) // Assuming cwd is .../tests
	cmd.Dir = projectRoot

	// Adjust sourcePath relative to projectRoot (which is just src/main.go)
	cmd.Args = []string{"go", "build", "-o", binaryPath, "./src/main.go"}

	if out, err := cmd.CombinedOutput(); err != nil {
		panic("failed to build binary: " + string(out))
	}

	code := m.Run()
	os.Exit(code)
}

func TestCLI_Validate_Schema(t *testing.T) {
	tempDir := t.TempDir()

	configContent := `
name: MyApp
version: 1.0.0
`
	configPath := filepath.Join(tempDir, "config.yaml")
	require.NoError(t, os.WriteFile(configPath, []byte(configContent), 0644))

	schemaContent := `
{
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "version": { "type": "string" }
  },
  "required": ["name", "version"]
}`
	schemaPath := filepath.Join(tempDir, "schema.json")
	require.NoError(t, os.WriteFile(schemaPath, []byte(schemaContent), 0644))

	cmd := exec.Command(binaryPath, "validate", "--config", configPath, "--schema", schemaPath)
	out, err := cmd.CombinedOutput()
	output := string(out)

	assert.NoError(t, err, "Validation failed: %s", output)
	assert.Contains(t, output, "Validation successful")
}

func TestCLI_Validate_Invalid(t *testing.T) {
	tempDir := t.TempDir()

	configContent := `
name: MyApp
`
	configPath := filepath.Join(tempDir, "config.yaml")
	require.NoError(t, os.WriteFile(configPath, []byte(configContent), 0644))

	schemaContent := `
{
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "version": { "type": "string" }
  },
  "required": ["name", "version"]
}`
	schemaPath := filepath.Join(tempDir, "schema.json")
	require.NoError(t, os.WriteFile(schemaPath, []byte(schemaContent), 0644))

	cmd := exec.Command(binaryPath, "validate", "--config", configPath, "--schema", schemaPath)
	out, err := cmd.CombinedOutput()
	output := string(out)

	assert.Error(t, err) // Should fail
	assert.Contains(t, output, "Validation failed")
	assert.Contains(t, output, "missing properties: 'version'")
}

func TestCLI_Validate_Profile(t *testing.T) {
	tempDir := t.TempDir()

	configContent := `
dev:
  host: localhost
prod:
  host: example.com
`
	configPath := filepath.Join(tempDir, "config.yaml")
	require.NoError(t, os.WriteFile(configPath, []byte(configContent), 0644))

	schemaContent := `
{
  "type": "object",
  "properties": {
    "host": { "type": "string" }
  },
  "required": ["host"]
}`
	schemaPath := filepath.Join(tempDir, "schema.json")
	require.NoError(t, os.WriteFile(schemaPath, []byte(schemaContent), 0644))

	// Validate 'dev' profile
	cmd := exec.Command(binaryPath, "validate", "--config", configPath, "--schema", schemaPath, "--profile", "dev")
	out, err := cmd.CombinedOutput()
	assert.NoError(t, err, "Failed validation for dev profile: %s", string(out))
	assert.Contains(t, string(out), "Validation successful")

	// Validate 'missing' profile
	cmdMissing := exec.Command(binaryPath, "validate", "--config", configPath, "--schema", schemaPath, "--profile", "missing")
	outMissing, errMissing := cmdMissing.CombinedOutput()
	assert.Error(t, errMissing)
	assert.Contains(t, string(outMissing), "profile 'missing' not found")
}
