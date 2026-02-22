package tests

import (
	"os"
	"os/exec"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestCLI_Run(t *testing.T) {
	// Let's adjust paths.
	rootDir, err := filepath.Abs("..")
	require.NoError(t, err)

	binaryPath := filepath.Join(rootDir, "yaml-merger-test-bin")

	buildCmd := exec.Command("go", "build", "-o", binaryPath, filepath.Join(rootDir, "src/main.go"))
	out, err := buildCmd.CombinedOutput()
	require.NoError(t, err, "Build failed: %s", string(out))
	defer os.Remove(binaryPath)

	// Create temp files
	file1 := filepath.Join(t.TempDir(), "file1.yaml")
	file2 := filepath.Join(t.TempDir(), "file2.yaml")

	err = os.WriteFile(file1, []byte("key: value1\nlist:\n  - item1"), 0644)
	require.NoError(t, err)
	err = os.WriteFile(file2, []byte("key: value2\nlist:\n  - item2"), 0644)
	require.NoError(t, err)

	// Test Case 1: Default (Append)
	runCmd := exec.Command(binaryPath, file1, file2)
	output, err := runCmd.CombinedOutput()
	require.NoError(t, err, "Run failed: %s", string(output))

	// Check YAML output structure. Exact string match is tricky with YAML formatting.
	// But `yaml.v3` is deterministic.
	// The actual output might differ in indentation.
	// Let's just check key presence.
	assert.Contains(t, string(output), "key: value2")
	assert.Contains(t, string(output), "- item1")
	assert.Contains(t, string(output), "- item2")

	// Test Case 2: Replace
	runCmd = exec.Command(binaryPath, "--array-mode", "replace", file1, file2)
	output, err = runCmd.CombinedOutput()
	require.NoError(t, err)

	assert.Contains(t, string(output), "key: value2")
	assert.Contains(t, string(output), "- item2")
	assert.NotContains(t, string(output), "- item1")

	// Test Case 3: JSON Output
	runCmd = exec.Command(binaryPath, "-o", "json", file1, file2)
	output, err = runCmd.CombinedOutput()
	require.NoError(t, err)

	assert.Contains(t, string(output), `"key": "value2"`)
	assert.Contains(t, string(output), `"item1"`)
	assert.Contains(t, string(output), `"item2"`)

	// Test Case 4: Overrides
	runCmd = exec.Command(binaryPath, "--set", "key=overridden", file1)
	output, err = runCmd.CombinedOutput()
	require.NoError(t, err)

	assert.Contains(t, string(output), "key: overridden")
}
