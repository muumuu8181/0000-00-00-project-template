package integration_test

import (
	"bytes"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
)

// Path to the built binary
var binaryPath string

func TestMain(m *testing.M) {
	// Build the binary
	tmpDir, err := os.MkdirTemp("", "jsonfmt_integration")
	if err != nil {
		fmt.Fprintf(os.Stderr, "failed to create temp dir: %v\n", err)
		os.Exit(1)
	}
	defer os.RemoveAll(tmpDir)

	binaryPath = filepath.Join(tmpDir, "jsonfmt")
	if os.Getenv("GOOS") == "windows" {
		binaryPath += ".exe"
	}

	// We are running from 122-json-formatter-go/tests, so source is ../src/main.go
	cmd := exec.Command("go", "build", "-o", binaryPath, "../src/main.go")
	if output, err := cmd.CombinedOutput(); err != nil {
		fmt.Fprintf(os.Stderr, "failed to build binary: %v\nOutput: %s\n", err, output)
		os.Exit(1)
	}

	os.Exit(m.Run())
}

func TestCLI(t *testing.T) {
	// Create a dummy schema file for testing
	schemaContent := `{"type": "object", "required": ["name"]}`
	schemaFile := "schema.json"
	if err := os.WriteFile(schemaFile, []byte(schemaContent), 0644); err != nil {
		t.Fatalf("failed to create schema file: %v", err)
	}
	defer os.Remove(schemaFile)

	tests := []struct {
		name        string
		args        []string
		input       string
		wantOutput  string
		wantError   bool
		checkOutput func(t *testing.T, output string)
	}{
		{
			name:       "Basic Format",
			args:       []string{},
			input:      `{"key":"value"}`,
			wantOutput: "{\n  \"key\": \"value\"\n}\n", // Note: fmt.Println adds newline
		},
		{
			name:       "Minify",
			args:       []string{"--minify"},
			input:      `{
  "key": "value"
}`,
			wantOutput: `{"key":"value"}` + "\n",
		},
		{
			name:       "Extract",
			args:       []string{"--extract", "key"},
			input:      `{"key":"value"}`,
			wantOutput: "\"value\"\n",
		},
		{
			name:       "Invalid JSON",
			args:       []string{},
			input:      `{"key":`,
			wantError:  true,
		},
		{
			name:       "Schema Validation Success",
			args:       []string{"--schema", schemaFile},
			input:      `{"name": "test"}`,
			wantOutput: "{\n  \"name\": \"test\"\n}\n",
		},
		{
			name:      "Schema Validation Failure",
			args:      []string{"--schema", schemaFile},
			input:     `{"age": 10}`,
			wantError: true,
		},
        {
            name: "Colorize Output",
            args: []string{"--color"}, // Force color
            input: `{"key":"value"}`,
            checkOutput: func(t *testing.T, output string) {
                 if !strings.Contains(output, "\x1b[") {
                     t.Errorf("expected ANSI escape codes in output, got: %q", output)
                 }
            },
        },
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			cmd := exec.Command(binaryPath, tt.args...)
			cmd.Stdin = strings.NewReader(tt.input)

			var out bytes.Buffer
			var errOut bytes.Buffer
			cmd.Stdout = &out
			cmd.Stderr = &errOut

			err := cmd.Run()
			if (err != nil) != tt.wantError {
				t.Errorf("expected error %v, got %v. Stderr: %s", tt.wantError, err, errOut.String())
			}

			if !tt.wantError && tt.wantOutput != "" {
				// Normalize line endings for Windows if needed, but here simple equality check
				if out.String() != tt.wantOutput {
					t.Errorf("expected output %q, got %q", tt.wantOutput, out.String())
				}
			}

			if tt.checkOutput != nil {
				tt.checkOutput(t, out.String())
			}
		})
	}
}
