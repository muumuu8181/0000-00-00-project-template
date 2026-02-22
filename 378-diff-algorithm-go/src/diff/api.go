package diff

// DiffLines computes the difference between two string slices (lines).
func DiffLines(src, dst []string) []Edit[string] {
	return Diff(src, dst)
}

// DiffChars computes the difference between two strings (characters).
func DiffChars(src, dst string) []Edit[rune] {
	srcRunes := []rune(src)
	dstRunes := []rune(dst)
	return Diff(srcRunes, dstRunes)
}

// CreatePatch generates a unified diff patch between two string slices (lines).
// contextLines is the number of context lines (e.g., 3).
func CreatePatch(srcName, dstName string, src, dst []string, contextLines int) (string, error) {
	edits := Diff(src, dst)
	return Unified(srcName, dstName, edits, contextLines)
}

// Apply applies a unified diff patch to the original string slice.
func Apply(original []string, patch string) ([]string, error) {
	return ApplyPatch(original, patch)
}
