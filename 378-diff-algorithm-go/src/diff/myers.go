package diff

// Op represents an edit operation.
type Op int

const (
	Equal Op = iota
	Delete
	Insert
)

// Edit represents a single change in the diff.
type Edit[T any] struct {
	Op  Op
	Val T
}

// Diff computes the Shortest Edit Script (SES) between two sequences.
// It uses the Myers diff algorithm (O(ND)).
// T must be comparable (e.g., string, rune, int).
func Diff[T comparable](src, dst []T) []Edit[T] {
	n := len(src)
	m := len(dst)
	max := n + m
	var trace []map[int]int

	// V[k] stores the furthest reaching point on diagonal k (x coordinate)
	v := make(map[int]int)
	v[1] = 0

	var x, y int

	// Run the Myers algorithm
	for d := 0; d <= max; d++ {
		// Store a copy of v for backtracking
		vCopy := make(map[int]int, len(v))
		for k, val := range v {
			vCopy[k] = val
		}
		trace = append(trace, vCopy)

		for k := -d; k <= d; k += 2 {
			// Find the endpoint of the furthest reaching D-path in diagonal k.
			var prevX int
			if k == -d || (k != d && v[k-1] < v[k+1]) {
				prevX = v[k+1] // Move down from k+1
			} else {
				prevX = v[k-1] + 1 // Move right from k-1
			}
			x = prevX
			y = x - k

			// Snake (diagonal move)
			for x < n && y < m && src[x] == dst[y] {
				x++
				y++
			}
			v[k] = x

			if x >= n && y >= m {
				return backtrack(trace, src, dst)
			}
		}
	}
	return []Edit[T]{}
}

// backtrack reconstructs the edit script from the trace.
func backtrack[T comparable](trace []map[int]int, src, dst []T) []Edit[T] {
	var edits []Edit[T]
	x, y := len(src), len(dst)

	// We iterate backwards from the last step (d) down to 1.
	for d := len(trace) - 1; d > 0; d-- {
		vPrev := trace[d]
		k := x - y

		// Determine which move we made to get to the start of this snake
		var prevK int
		if k == -d || (k != d && vPrev[k-1] < vPrev[k+1]) {
			prevK = k + 1 // Came from k+1 (Down/Insert)
		} else {
			prevK = k - 1 // Came from k-1 (Right/Delete)
		}

		prevX := vPrev[prevK]
		prevY := prevX - prevK

		// Calculate start of snake
		var snakeStartX, snakeStartY int
		if prevK == k + 1 { // Down
			snakeStartX = prevX
			snakeStartY = prevY + 1
		} else { // Right
			snakeStartX = prevX + 1
			snakeStartY = prevY
		}

		// 1. Reverse Snake (Diagonal moves)
		for x > snakeStartX && y > snakeStartY {
			edits = append(edits, Edit[T]{Op: Equal, Val: src[x-1]})
			x--
			y--
		}

		// 2. Record Edit
		if prevK == k + 1 { // Down -> Insert
			edits = append(edits, Edit[T]{Op: Insert, Val: dst[y-1]})
			y--
		} else { // Right -> Delete
			edits = append(edits, Edit[T]{Op: Delete, Val: src[x-1]})
			x--
		}
	}

	// Handle any remaining snake at d=0 (from (0,0) to first edit or end)
	for x > 0 && y > 0 {
		edits = append(edits, Edit[T]{Op: Equal, Val: src[x-1]})
		x--
		y--
	}

	// Reverse the edits to get the correct order (Start -> End)
	for i, j := 0, len(edits)-1; i < j; i, j = i+1, j-1 {
		edits[i], edits[j] = edits[j], edits[i]
	}

	return edits
}
