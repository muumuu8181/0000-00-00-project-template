package tests

import (
	"fmt"
	"strings"
	"testing"

	"github.com/generic/378-diff-algorithm-go/src/diff"
)

func TestIntegration_LargeFile(t *testing.T) {
	n := 1000
	src := make([]string, n)
	dst := make([]string, n)
	for i := 0; i < n; i++ {
		src[i] = fmt.Sprintf("Line %d %s", i, strings.Repeat("A", i%10))
		if i%10 == 0 {
			dst[i] = fmt.Sprintf("Modified %d %s", i, strings.Repeat("B", i%10))
		} else {
			dst[i] = src[i]
		}
	}

	// Create Patch
	// Use public API
	patch, err := diff.CreatePatch("old", "new", src, dst, 3)
	if err != nil {
		t.Fatalf("CreatePatch failed: %v", err)
	}

	// Apply Patch
	result, err := diff.Apply(src, patch)
	if err != nil {
		t.Fatalf("Apply failed: %v", err)
	}

	// Verify
	if len(result) != len(dst) {
		t.Fatalf("Length mismatch: got %d, want %d", len(result), len(dst))
	}
	for i := range dst {
		if result[i] != dst[i] {
			t.Errorf("Mismatch at line %d:\nGot:  %s\nWant: %s", i, result[i], dst[i])
			break
		}
	}
}

func TestIntegration_UTF8(t *testing.T) {
	src := []string{"あ", "い", "う", "え", "お"}
	dst := []string{"あ", "い", "modified", "お"}

	patch, err := diff.CreatePatch("utf8_a", "utf8_b", src, dst, 3)
	if err != nil {
		t.Fatalf("CreatePatch failed: %v", err)
	}

	res, err := diff.Apply(src, patch)
	if err != nil {
		t.Fatalf("Apply failed: %v", err)
	}

	if len(res) != len(dst) {
		t.Errorf("Length mismatch: got %d, want %d", len(res), len(dst))
	}
	if res[2] != "modified" {
		t.Errorf("Content mismatch at index 2: got %s", res[2])
	}
}

func TestIntegration_Identical(t *testing.T) {
	src := []string{"A", "B", "C"}
	dst := []string{"A", "B", "C"}

	patch, err := diff.CreatePatch("a", "b", src, dst, 3)
	if err != nil {
		t.Fatal(err)
	}

	// Patch should be empty (or just header?)
	// Unified returns header even if empty edits.
	// But standard diff returns empty string if files identical?
	// diff -u a a -> empty output.
	// My implementation returns header.
	// Let's check my implementation.
	// if n == 0 { return sb.String(), nil }
	// sb has header. So it returns header.
	// Standard diff usually returns NOTHING if identical.
	// I should align with standard behavior?
	// "Unified diff output" implies the format.
	// If I return header, `patch` command usually accepts it as "empty patch".
	// Let's verify `Apply` handles it.

	res, err := diff.Apply(src, patch)
	if err != nil {
		t.Fatal(err)
	}
	if len(res) != len(src) {
		t.Error("Result length mismatch")
	}
	for i := range src {
		if res[i] != src[i] {
			t.Error("Result content mismatch")
		}
	}
}
