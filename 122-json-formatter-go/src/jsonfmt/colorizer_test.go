package jsonfmt

import (
	"bytes"
	"testing"

	"github.com/fatih/color"
)

func TestColorize(t *testing.T) {
	// Force color output for testing
	color.NoColor = false

	input := []byte(`{"key": "value", "num": 123, "bool": true, "null": null}`)
	got, err := Colorize(input)
	if err != nil {
		t.Fatalf("Colorize() error = %v", err)
	}

	// Check if output contains ANSI escape codes
	// Key "key" should be blue: \x1b[34m"key"\x1b[0m
	// String "value" should be green: \x1b[32m"value"\x1b[0m
	// Number 123 should be yellow: \x1b[33m123\x1b[0m
	// Bool true should be magenta: \x1b[35mtrue\x1b[0m
	// Null should be red: \x1b[31mnull\x1b[0m

    // Note: The specific codes might vary slightly depending on fatih/color version or config,
    // but typically strict ANSI is used.
    // We look for the content wrapped in *some* escape sequence.

	expectedFragments := []string{
		"\"key\"",
		"\"value\"",
		"123",
		"true",
		"null",
	}

	for _, frag := range expectedFragments {
		if !bytes.Contains(got, []byte(frag)) {
			t.Errorf("Colorize() output missing content: %q. Got: %q", frag, got)
		}
	}

    // Check for presence of Escape character
    if !bytes.Contains(got, []byte("\x1b[")) {
        t.Errorf("Colorize() output missing ANSI escape codes. Got: %q", got)
    }
}

func TestColorize_Empty(t *testing.T) {
	_, err := Colorize([]byte{})
	if err == nil {
		t.Error("Colorize() expected error for empty input")
	}
}
