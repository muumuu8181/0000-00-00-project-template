package output

import (
	"bytes"
	"strings"
	"testing"

	"github.com/user/116-port-scanner-go/src/model"
)

func TestFormatResults_JSON(t *testing.T) {
	results := []model.ScanResult{
		{Port: 80, Protocol: "tcp", State: "open", Service: "http", Banner: "Apache"},
	}

	var buf bytes.Buffer
	err := FormatResults(&buf, results, "json")
	if err != nil {
		t.Fatalf("FormatResults failed: %v", err)
	}

	expected := `"port": 80`
	if !strings.Contains(buf.String(), expected) {
		t.Errorf("Expected JSON output containing %q, got %q", expected, buf.String())
	}
}

func TestFormatResults_CSV(t *testing.T) {
	results := []model.ScanResult{
		{Port: 80, Protocol: "tcp", State: "open", Service: "http", Banner: "Apache"},
	}

	var buf bytes.Buffer
	err := FormatResults(&buf, results, "csv")
	if err != nil {
		t.Fatalf("FormatResults failed: %v", err)
	}

	expected := "80,tcp,open,http,Apache"
	if !strings.Contains(buf.String(), expected) {
		t.Errorf("Expected CSV output containing %q, got %q", expected, buf.String())
	}
}

func TestFormatResults_Text(t *testing.T) {
	results := []model.ScanResult{
		{Port: 80, Protocol: "tcp", State: "open", Service: "http", Banner: "Apache"},
	}

	var buf bytes.Buffer
	err := FormatResults(&buf, results, "text")
	if err != nil {
		t.Fatalf("FormatResults failed: %v", err)
	}

	// Tabwriter aligns columns, so exact match is tricky. Just check port.
	if !strings.Contains(buf.String(), "80") {
		t.Errorf("Expected Text output containing 80, got %q", buf.String())
	}
	if !strings.Contains(buf.String(), "Apache") {
		t.Errorf("Expected Text output containing Apache, got %q", buf.String())
	}
}
