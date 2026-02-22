# Architecture

## Overview

This library implements the Myers diff algorithm to compute the shortest edit script (SES) between two sequences. It supports both line-level and character-level differences and provides utilities for formatting differences (Unified, Side-by-Side) and patch management.

## Core Algorithm: Myers Diff

The core logic resides in `src/diff_lib/core.py`. The Myers algorithm finds the Shortest Common Supersequence (SCS) or Longest Common Subsequence (LCS), which is equivalent to finding the shortest path in an edit graph.

### Edit Graph

- **Nodes**: (x, y) coordinates where x is the index in the original sequence and y is the index in the new sequence.
- **Edges**:
  - Horizontal: (x, y) -> (x+1, y) corresponds to a deletion from the original.
  - Vertical: (x, y) -> (x, y+1) corresponds to an insertion into the new.
  - Diagonal: (x, y) -> (x+1, y+1) corresponds to a match (KEEP).

### The Algorithm

The algorithm explores the graph by "snakes". A snake is a path consisting of zero or more diagonal moves. The search proceeds in layers of depth `D` (number of non-diagonal edits).

For each depth `D` (from 0 to N+M):
1. We iterate through diagonals `k` (where `k = x - y`) ranging from `-D` to `D`.
2. For each `k`, we determine the furthest reaching point `x` by extending the path from either `k-1` (move right/delete) or `k+1` (move down/insert).
3. Once the edit move is chosen, we extend as far as possible along the diagonal (matching items).
4. If we reach `(N, M)`, a solution is found.

### Complexity

- **Time Complexity**: O((N + M) * D), where N and M are the lengths of the sequences and D is the size of the edit script. In the worst case, D = N + M, leading to O((N + M)^2).
- **Space Complexity**: O((N + M) * D) to store the trace for backtracking. This implementation stores the `v` array (size proportional to D) for each step D.

## Data Structures

### `EditType` (Enum)

- `KEEP`: The element exists in both sequences.
- `INSERT`: The element exists only in the new sequence.
- `DELETE`: The element exists only in the original sequence.

### `EditOp` (Dataclass)

Represents a single operation.
- `op_type`: `EditType`
- `content`: The element (string, line, char).
- `orig_index`: Index in the original sequence (None for INSERT).
- `new_index`: Index in the new sequence (None for DELETE).

## Patch System

The patch system (`src/diff_lib/patch.py`) allows generating and applying unified diffs.

- **Generation**: Uses `diff_lines` and `format_unified`.
- **Application**:
  - Parses the unified diff into "hunks".
  - Verifies that the context lines in the hunk match the original text.
  - Reconstructs the new text by applying deletions and insertions.
  - Handles newline normalization (treats missing newlines at EOF strictly if denoted by `\ No newline...`).

## Module Structure

- `diff_lib.core`: Myers algorithm implementation.
- `diff_lib.models`: Data types.
- `diff_lib.api`: High-level functions (`diff_lines`, `diff_chars`).
- `diff_lib.formatters`: Output formatting (`format_unified`, `format_side_by_side`).
- `diff_lib.patch`: Patch generation and application.
