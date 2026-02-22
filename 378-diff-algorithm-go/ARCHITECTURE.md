# Architecture

This document describes the internal design and algorithm of the `378-diff-algorithm-go` library.

## Core Algorithm: Myers Diff

The library implements the Myers Diff Algorithm (published by Eugene W. Myers in 1986). This algorithm finds the Shortest Edit Script (SES) between two sequences, `A` and `B`, of lengths `N` and `M`.

### Concepts

1.  **Edit Graph**: A grid where `(x, y)` corresponds to comparing `A[x]` and `B[y]`.
    -   Horizontal edges correspond to deletions from `A`.
    -   Vertical edges correspond to insertions into `B`.
    -   Diagonal edges correspond to matches (`A[x] == B[y]`).
2.  **D-Path**: A path from `(0,0)` to `(N,M)` with exactly `D` non-diagonal edges. The algorithm finds the smallest `D` (SES length).
3.  **Diagonals (k)**: The grid is indexed by diagonals `k = x - y`.
4.  **V Array**: `V[k]` stores the furthest reaching `x` coordinate on diagonal `k` for a given `D`.

### Algorithm Steps

1.  Initialize `V[1] = 0`.
2.  Iterate `D` from `0` to `N+M`.
3.  For each `k` in range `[-D, D]`:
    -   Compute the starting point `(x, y)` based on previous `D-1` steps:
        -   If `k == -D` or `V[k-1] < V[k+1]`, move down from `k+1` (Insertion).
        -   Else, move right from `k-1` (Deletion).
    -   Follow diagonal edges (snakes) as far as possible while `A[x] == B[y]`.
    -   Update `V[k]`.
    -   If `(x, y) >= (N, M)`, solution found.
4.  **Backtracking**: To reconstruct the path, we store a snapshot of `V` at each `D` step (`trace`). We traverse backwards from the solution point to `(0,0)` using the `trace`.

### Complexity

-   **Time**: O(ND), where `N+M` is sum of lengths and `D` is the number of differences. In worst case (completely different), O((N+M)^2).
-   **Space**: O(ND) to store the trace. (Note: A linear space refinement exists but is not implemented here for simplicity, as the requirement did not specify large file optimization).

## Unified Diff Generation

The `Unified` function converts the raw edit script into the standard Unified Diff format.

1.  **Identify Hunks**:
    -   Scan the edits.
    -   Group changes that are separated by `2 * contextLines` or fewer unchanged lines.
    -   Compute line numbers relative to the original and modified files.
2.  **Format**:
    -   Header: `--- srcName`, `+++ dstName`.
    -   Hunk Header: `@@ -start,len +start,len @@`.
    -   Content: Space for context/equal, `-` for deletion, `+` for insertion.

## Patch Application

The `Apply` function applies a Unified Diff patch to an original file.

1.  **Parsing**:
    -   Parses the patch string into Hunks.
    -   Strictly validates headers and line prefixes.
2.  **Application**:
    -   Iterates through hunks.
    -   Locates the target line in the original file (`StartSrc`).
    -   Strictly verifies that context lines in the hunk match the original file content.
    -   Replaces the context+deleted lines with context+inserted lines.
    -   Outputs the resulting file content.

## Design Decisions

-   **Generics**: The core `Diff` function uses Go generics (`[T comparable]`) to support any sequence type (lines as `[]string`, characters as `[]rune` or string, integers, etc.).
-   **Strict Patching**: The patch application is strict (context must match exactly). Fuzzy matching is not implemented, prioritizing correctness and simplicity.
