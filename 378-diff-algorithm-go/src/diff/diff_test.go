package diff

import (
	"strings"
	"testing"
)

func TestDiffSimple(t *testing.T) {
	src := []string{"A", "B", "C"}
	dst := []string{"A", "C", "D"}

	edits := Diff(src, dst)

	var res []string
	srcIdx := 0
	for _, e := range edits {
		switch e.Op {
		case Equal:
			if src[srcIdx] != e.Val {
				t.Errorf("Equal mismatch: %v != %v", src[srcIdx], e.Val)
			}
			res = append(res, e.Val)
			srcIdx++
		case Delete:
			if src[srcIdx] != e.Val {
				t.Errorf("Delete mismatch: %v != %v", src[srcIdx], e.Val)
			}
			srcIdx++
		case Insert:
			res = append(res, e.Val)
		}
	}

	if len(res) != len(dst) {
		t.Errorf("Length mismatch: got %d, want %d", len(res), len(dst))
	}
	for i := range dst {
		if res[i] != dst[i] {
			t.Errorf("Mismatch at %d: got %s, want %s", i, res[i], dst[i])
		}
	}
}

func TestUnified(t *testing.T) {
	src := []string{"A", "B", "C"}
	dst := []string{"A", "C", "D"}
	edits := Diff(src, dst)

	patch, err := Unified("a.txt", "b.txt", edits, 3)
	if err != nil {
		t.Fatalf("Unified failed: %v", err)
	}

	expected := `--- a.txt
+++ b.txt
@@ -1,3 +1,3 @@
 A
-B
 C
+D
`
	if strings.TrimSpace(patch) != strings.TrimSpace(expected) {
		t.Errorf("Unified mismatch:\nGot:\n%s\nWant:\n%s", patch, expected)
	}
}

func TestApplyPatch(t *testing.T) {
	src := []string{"A", "B", "C"}
	patch := `--- a.txt
+++ b.txt
@@ -1,3 +1,3 @@
 A
-B
 C
+D
`
	result, err := ApplyPatch(src, patch)
	if err != nil {
		t.Fatalf("ApplyPatch failed: %v", err)
	}

	expected := []string{"A", "C", "D"}
	if len(result) != len(expected) {
		t.Fatalf("Length mismatch: %d vs %d", len(result), len(expected))
	}
	for i := range expected {
		if result[i] != expected[i] {
			t.Errorf("Mismatch at %d: %s vs %s", i, result[i], expected[i])
		}
	}
}

func TestEmptyFile(t *testing.T) {
	src := []string{}
	dst := []string{"A"}

	edits := Diff(src, dst)
	patch, err := Unified("a", "b", edits, 3)
	if err != nil {
		t.Fatal(err)
	}

	if !strings.Contains(patch, "-0,0 +1") {
		t.Errorf("Expected empty file header, got: %s", patch)
	}

	res, err := ApplyPatch(src, patch)
	if err != nil {
		t.Fatal(err)
	}
	if len(res) != 1 || res[0] != "A" {
		t.Errorf("ApplyPatch empty failed: %v", res)
	}
}

func TestDiffChars(t *testing.T) {
	src := "ABC"
	dst := "ACD"
	edits := DiffChars(src, dst)

	if len(edits) != 4 {
		t.Errorf("Expected 4 edits, got %d", len(edits))
	}
}

func TestApplyPatchMismatch(t *testing.T) {
	src := []string{"A", "B", "C"}
	// Patch expects 'X' but src has 'B'
	patch := `--- a
+++ b
@@ -1,3 +1,3 @@
 A
-X
 C
+D
`
	_, err := ApplyPatch(src, patch)
	if err == nil {
		t.Fatal("Expected error due to mismatch B!=X")
	}
}
