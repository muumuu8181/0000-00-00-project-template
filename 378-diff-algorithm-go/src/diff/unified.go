package diff

import (
	"fmt"
	"strings"
)

// Unified generates a unified diff string from a list of string edits.
// srcName and dstName are filenames to display in the header.
// contextLines is the number of unchanged lines to include around differences (usually 3).
func Unified(srcName, dstName string, edits []Edit[string], contextLines int) (string, error) {
	if contextLines < 0 {
		contextLines = 3
	}

	var sb strings.Builder
	sb.WriteString(fmt.Sprintf("--- %s\n", srcName))
	sb.WriteString(fmt.Sprintf("+++ %s\n", dstName))

	n := len(edits)
	if n == 0 {
		return sb.String(), nil
	}

	// 1. Identify "hunk ranges" in terms of edit indices.
	// A range is a segment of the edits slice that should be displayed.
	type Range struct {
		Start int
		End   int // Inclusive
	}

	var ranges []Range
	var current *Range

	for i, edit := range edits {
		if edit.Op != Equal {
			start := i - contextLines
			if start < 0 {
				start = 0
			}
			end := i + contextLines
			if end >= n {
				end = n - 1
			}

			if current == nil {
				current = &Range{Start: start, End: end}
			} else {
				// Check for overlap or adjacency (including the context gap)
				// If the new start is within the current end + 1 (overlapping or adjacent), merge.
				// Actually, since we already included context in Start/End, strictly overlapping ranges merge.
				if start <= current.End+1 {
					if end > current.End {
						current.End = end
					}
				} else {
					ranges = append(ranges, *current)
					current = &Range{Start: start, End: end}
				}
			}
		}
	}
	if current != nil {
		ranges = append(ranges, *current)
	}

	// 2. Output each hunk
	// We need to track line numbers.
	// We can't just jump to range.Start because we need to know the line numbers up to that point.
	// Or we can pre-calculate line numbers for each edit index.

	// Let's pre-calculate line numbers.
	// srcLines[i] is the line number in source for edits[i].
	// dstLines[i] is the line number in dest for edits[i].
	// Note: If Insert, srcLine doesn't advance. If Delete, dstLine doesn't advance.
	type LineInfo struct {
		Src int
		Dst int
	}
	lines := make([]LineInfo, n+1) // +1 for the end state

	sLine, dLine := 1, 1
	for i, edit := range edits {
		lines[i] = LineInfo{Src: sLine, Dst: dLine}
		switch edit.Op {
		case Equal:
			sLine++
			dLine++
		case Delete:
			sLine++
		case Insert:
			dLine++
		}
	}
	lines[n] = LineInfo{Src: sLine, Dst: dLine}

	for _, rng := range ranges {
		// Hunk Header: @@ -oldStart,oldLen +newStart,newLen @@
		// Calculate lengths.
		// Iterate from rng.Start to rng.End

		// The range might start with Equal lines.
		// Start lines are lines[rng.Start].Src/Dst.

		// Wait, if the hunk contains only Equal (shouldn't happen due to logic above), len is 0?
		// No, logic above ensures ranges only exist if there's a change.

		// Calculate lengths by iterating the range
		oldLen := 0
		newLen := 0
		for i := rng.Start; i <= rng.End; i++ {
			op := edits[i].Op
			if op == Equal || op == Delete {
				oldLen++
			}
			if op == Equal || op == Insert {
				newLen++
			}
		}

		startSrc := lines[rng.Start].Src
		startDst := lines[rng.Start].Dst

		// Adjust start line for empty ranges (standard unified diff behavior)
		if oldLen == 0 {
			startSrc--
		}
		if newLen == 0 {
			startDst--
		}

		// Standard diff: if length is 1, omit comma.
		srcHeader := fmt.Sprintf("%d", startSrc)
		if oldLen != 1 {
			srcHeader += fmt.Sprintf(",%d", oldLen)
		}

		dstHeader := fmt.Sprintf("%d", startDst)
		if newLen != 1 {
			dstHeader += fmt.Sprintf(",%d", newLen)
		}

		sb.WriteString(fmt.Sprintf("@@ -%s +%s @@\n", srcHeader, dstHeader))

		for i := rng.Start; i <= rng.End; i++ {
			edit := edits[i]
			switch edit.Op {
			case Equal:
				sb.WriteString(" " + edit.Val + "\n")
			case Delete:
				sb.WriteString("-" + edit.Val + "\n")
			case Insert:
				sb.WriteString("+" + edit.Val + "\n")
			}
		}
	}

	return sb.String(), nil
}
