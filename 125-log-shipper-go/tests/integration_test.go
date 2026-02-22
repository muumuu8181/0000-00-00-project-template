package tests

import (
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestIntegration_FileMode(t *testing.T) {
	// 1. Build the binary
	wd, err := os.Getwd()
	if err != nil {
		t.Fatal(err)
	}
	moduleRoot := filepath.Join(wd, "..")

	tmpBuildDir, err := os.MkdirTemp("", "log_shipper_build")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tmpBuildDir)

	binPath := filepath.Join(tmpBuildDir, "log-shipper")
    if os.PathSeparator == '\\' {
        binPath += ".exe"
    }

	// Build from module root
	buildCmd := exec.Command("go", "build", "-o", binPath, "./src/main.go")
	buildCmd.Dir = moduleRoot
	if out, err := buildCmd.CombinedOutput(); err != nil {
		t.Fatalf("Failed to build: %v, %s", err, out)
	}

	// 2. Setup Test Environment
	tmpDir, err := os.MkdirTemp("", "integ_test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tmpDir)

	inputFile := filepath.Join(tmpDir, "input.log")
	outputFile := filepath.Join(tmpDir, "output.log")

	// Create input file
	f, err := os.Create(inputFile)
	if err != nil {
		t.Fatal(err)
	}
	f.Close()

	// 3. Start Shipper
	cmd := exec.Command(binPath,
		"--log-file", inputFile,
		"--ship-mode", "file",
		"--output-file", outputFile,
		"--log-level", "INFO",
	)

	if err := cmd.Start(); err != nil {
		t.Fatalf("Failed to start shipper: %v", err)
	}
	defer func() {
		if cmd.Process != nil {
			cmd.Process.Signal(os.Interrupt)
			cmd.Wait()
		}
	}()

	// Wait for startup
	time.Sleep(1 * time.Second)

	// 4. Write Logs
	f, err = os.OpenFile(inputFile, os.O_APPEND|os.O_WRONLY, 0644)
	if err != nil {
		t.Fatal(err)
	}

	if _, err := f.WriteString("[INFO] Message 1\n"); err != nil {
		t.Fatal(err)
	}
	if _, err := f.WriteString("[DEBUG] Message 2\n"); err != nil {
		t.Fatal(err)
	}
	if _, err := f.WriteString("[ERROR] Message 3\n"); err != nil {
		t.Fatal(err)
	}
	f.Close()

	// Wait for processing
	time.Sleep(3 * time.Second)

	// 5. Verify Output
	content, err := os.ReadFile(outputFile)
	if err != nil {
		t.Fatalf("Failed to read output file: %v", err)
	}
	sContent := string(content)

	if !strings.Contains(sContent, "Message 1") {
		t.Error("Expected output to contain 'Message 1'")
	}
	if strings.Contains(sContent, "Message 2") {
		t.Error("Expected output NOT to contain 'Message 2' (DEBUG)")
	}
	if !strings.Contains(sContent, "Message 3") {
		t.Error("Expected output to contain 'Message 3'")
	}
}
