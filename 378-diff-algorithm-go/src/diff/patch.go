package diff

import (
	"bufio"
	"fmt"
	"strconv"
	"strings"
)

// ApplyPatch applies a unified diff patch to the original string slice.
// It performs strict application: the context must match exactly at the specified line numbers.
func ApplyPatch(original []string, patch string) ([]string, error) {
	hunks, err := parsePatch(patch)
	if err != nil {
		return nil, err
	}

	// Apply hunks
	// Since line numbers in hunks refer to the original file, we can process them strictly.
	// However, we need to handle them in order.
	// We'll build the new content.

	// Check for overlapping hunks or unordered?
	// Unified diffs are usually sorted. We assume sorted.

	var result []string
	srcIdx := 0 // 0-based index in original

	for _, hunk := range hunks {
		// Hunk start line is 1-based.
		// If OldLen == 0, it's a pure insertion after StartSrc.
		// If OldLen > 0, it starts at StartSrc (which corresponds to index StartSrc-1).

		var targetIdx int
		if hunk.OldLen == 0 {
			targetIdx = hunk.StartSrc
		} else {
			targetIdx = hunk.StartSrc - 1
		}

		// Ensure targetIdx is valid
		if targetIdx < 0 {
			targetIdx = 0
		}

		if targetIdx < srcIdx {
			return nil, fmt.Errorf("hunks out of order or overlapping at line %d", hunk.StartSrc)
		}

		// Append unchanged lines before this hunk
		if targetIdx > len(original) {
			return nil, fmt.Errorf("hunk start line %d is past end of file", hunk.StartSrc)
		}
		result = append(result, original[srcIdx:targetIdx]...)
		srcIdx = targetIdx

		// Process hunk lines
		for _, line := range hunk.Lines {
			if len(line) == 0 {
				continue // Should not happen in valid patch, but ignore empty lines
			}
			op := line[0]
			content := line[1:]

			switch op {
			case ' ':
				// Context: must match original
				if srcIdx >= len(original) {
					return nil, fmt.Errorf("context mismatch: unexpected end of file at line %d", srcIdx+1)
				}
				if original[srcIdx] != content {
					return nil, fmt.Errorf("context mismatch at line %d:\nexpected: %s\nfound:    %s", srcIdx+1, content, original[srcIdx])
				}
				result = append(result, content)
				srcIdx++
			case '-':
				// Delete: must match original
				if srcIdx >= len(original) {
					return nil, fmt.Errorf("deletion mismatch: unexpected end of file at line %d", srcIdx+1)
				}
				if original[srcIdx] != content {
					return nil, fmt.Errorf("deletion mismatch at line %d:\nexpected: %s\nfound:    %s", srcIdx+1, content, original[srcIdx])
				}
				// Don't append to result
				srcIdx++
			case '+':
				// Insert: append to result
				result = append(result, content)
			}
		}
	}

	// Append remaining lines
	if srcIdx < len(original) {
		result = append(result, original[srcIdx:]...)
	}

	return result, nil
}

type hunk struct {
	StartSrc int
	OldLen   int
	StartDst int
	NewLen   int
	Lines    []string
}

func parsePatch(patch string) ([]hunk, error) {
	scanner := bufio.NewScanner(strings.NewReader(patch))
	var hunks []hunk
	var currentHunk *hunk

	for scanner.Scan() {
		line := scanner.Text()
		if strings.HasPrefix(line, "--- ") || strings.HasPrefix(line, "+++ ") {
			continue
		}
		if strings.HasPrefix(line, "@@ ") {
			// Parse header: @@ -1,2 +3,4 @@
			// parts: ["@@", "-1,2", "+3,4", "@@"]
			parts := strings.Fields(line)
			if len(parts) < 4 {
				return nil, fmt.Errorf("invalid hunk header: %s", line)
			}

			h := hunk{}

			// Parse -old
			oldPart := strings.TrimPrefix(parts[1], "-")
			if strings.Contains(oldPart, ",") {
				ps := strings.Split(oldPart, ",")
				var err error
				h.StartSrc, err = strconv.Atoi(ps[0])
				if err != nil {
					return nil, fmt.Errorf("invalid start src in hunk header: %s", line)
				}
				h.OldLen, err = strconv.Atoi(ps[1])
				if err != nil {
					return nil, fmt.Errorf("invalid old len in hunk header: %s", line)
				}
			} else {
				var err error
				h.StartSrc, err = strconv.Atoi(oldPart)
				if err != nil {
					return nil, fmt.Errorf("invalid start src in hunk header: %s", line)
				}
				h.OldLen = 1 // Default length 1
			}

			// Parse +new
			newPart := strings.TrimPrefix(parts[2], "+")
			if strings.Contains(newPart, ",") {
				ps := strings.Split(newPart, ",")
				var err error
				h.StartDst, err = strconv.Atoi(ps[0])
				if err != nil {
					return nil, fmt.Errorf("invalid start dst in hunk header: %s", line)
				}
				h.NewLen, err = strconv.Atoi(ps[1])
				if err != nil {
					return nil, fmt.Errorf("invalid new len in hunk header: %s", line)
				}
			} else {
				var err error
				h.StartDst, err = strconv.Atoi(newPart)
				if err != nil {
					return nil, fmt.Errorf("invalid start dst in hunk header: %s", line)
				}
				h.NewLen = 1
			}

			if currentHunk != nil {
				hunks = append(hunks, *currentHunk)
			}
			currentHunk = &h
			currentHunk.Lines = []string{}
			continue
		}

		if currentHunk != nil {
			if len(line) > 0 {
				first := line[0]
				if first == ' ' || first == '-' || first == '+' {
					currentHunk.Lines = append(currentHunk.Lines, line)
				} else if first == '\\' {
					// \ No newline at end of file - ignore
				} else {
					// Maybe part of the diff but unknown? Treat as context?
					// Or error? Strict parsing usually errors or treats as garbage.
					// We'll ignore for now.
				}
			} else {
				// Empty line usually means context (space) but trimmed?
				// Treat as empty context line
				currentHunk.Lines = append(currentHunk.Lines, " ")
			}
		}
	}
	if currentHunk != nil {
		hunks = append(hunks, *currentHunk)
	}

	return hunks, nil
}
