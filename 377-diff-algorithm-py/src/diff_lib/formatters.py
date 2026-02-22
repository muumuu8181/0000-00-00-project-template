from typing import List, Tuple

from .models import EditOp, EditType


def format_unified(edits: List[EditOp[str]], context_lines: int = 3) -> str:
    """
    Formats the edits into a Unified Diff string.

    Args:
        edits: The list of edit operations.
        context_lines: Number of context lines to show around changes.

    Returns:
        A string representing the unified diff.
    """
    if not edits:
        return ""

    lines: List[str] = []
    lines.append("--- Original")
    lines.append("+++ New")

    hunk_ranges = _group_into_hunks(edits, context_lines)

    for start_idx, end_idx in hunk_ranges:
        hunk = edits[start_idx:end_idx]

        orig_start = 0
        new_start = 0
        orig_count = 0
        new_count = 0

        # Calculate orig_start
        curr = start_idx
        while curr >= 0 and edits[curr].orig_index is None:
            curr -= 1

        if curr >= 0:
            orig_start = edits[curr].orig_index + 1
            if curr < start_idx:
                orig_start += 1
        else:
            orig_start = 0

        # Calculate new_start
        curr = start_idx
        while curr >= 0 and edits[curr].new_index is None:
            curr -= 1

        if curr >= 0:
            new_start = edits[curr].new_index + 1
            if curr < start_idx:
                new_start += 1
        else:
            new_start = 0

        # Count lines
        for op in hunk:
            if op.op_type in (EditType.KEEP, EditType.DELETE):
                orig_count += 1
            if op.op_type in (EditType.KEEP, EditType.INSERT):
                new_count += 1

        # Adjust start if we have content at start of file
        if orig_start == 0 and orig_count > 0:
            orig_start = 1
        if new_start == 0 and new_count > 0:
            new_start = 1

        orig_range = (
            f"{orig_start}" if orig_count == 1 else f"{orig_start},{orig_count}"
        )
        new_range = f"{new_start}" if new_count == 1 else f"{new_start},{new_count}"

        # Adjust for empty counts (0 length ranges)
        if orig_count == 0:
            orig_range = f"{orig_start},0"

        if new_count == 0:
            new_range = f"{new_start},0"

        header = f"@@ -{orig_range} +{new_range} @@"
        lines.append(header)

        for op in hunk:
            val = op.content.rstrip("\n")
            has_newline = op.content.endswith("\n")

            if op.op_type == EditType.KEEP:
                lines.append(f" {val}")
            elif op.op_type == EditType.DELETE:
                lines.append(f"-{val}")
            elif op.op_type == EditType.INSERT:
                lines.append(f"+{val}")

            if not has_newline:
                lines.append(r"\ No newline at end of file")

    return "\n".join(lines) + "\n"


def _group_into_hunks(
    edits: List[EditOp[str]], context: int
) -> List[Tuple[int, int]]:
    """
    Groups edits into hunks based on context distance.
    Returns a list of (start_index, end_index) tuples.
    """
    # We iterate edits.
    # We keep 'context' lines of KEEPs before a change.
    # We keep 'context' lines of KEEPs after a change.
    # If two changes are separated by <= 2*context lines, merge them.

    # Simple state machine.

    # Iterate and mark indices of changes (INSERT/DELETE).
    changes = [i for i, op in enumerate(edits) if op.op_type != EditType.KEEP]

    if not changes:
        return []

    # Determine ranges of interest [start, end] in edits list
    ranges: List[Tuple[int, int]] = []

    for i in changes:
        start = max(0, i - context)
        end = min(len(edits), i + context + 1)

        if ranges and start < ranges[-1][1]:
            # Overlap or adjacent, merge
            prev_start, prev_end = ranges.pop()
            ranges.append((prev_start, max(end, prev_end)))
        else:
            ranges.append((start, end))

    return ranges


def format_side_by_side(edits: List[EditOp[str]], width: int = 120) -> str:
    """
    Formats the edits into a Side-by-Side Diff string.

    Args:
        edits: The list of edit operations.
        width: Total width of the output.

    Returns:
        A string representing the side-by-side diff.
    """
    if not edits:
        return ""

    lines: List[str] = []
    # Calculate column width (half of total minus separator)
    col_width = (width - 3) // 2

    idx = 0
    n = len(edits)

    while idx < n:
        op = edits[idx]
        left = ""
        right = ""
        sep = "   "

        content = op.content.rstrip("\n")
        # Truncate content
        content_trunc = (
            (content[: col_width - 3] + "...")
            if len(content) > col_width
            else content
        )

        if op.op_type == EditType.KEEP:
            left = f"{content_trunc:<{col_width}}"
            right = f"{content_trunc:<{col_width}}"
            sep = "   "
            lines.append(f"{left}{sep}{right}")
            idx += 1

        elif op.op_type == EditType.DELETE:
            # Check if next is INSERT (modification)
            if idx + 1 < n and edits[idx + 1].op_type == EditType.INSERT:
                next_op = edits[idx + 1]
                next_content = next_op.content.rstrip("\n")
                next_trunc = (
                    (next_content[: col_width - 3] + "...")
                    if len(next_content) > col_width
                    else next_content
                )

                left = f"{content_trunc:<{col_width}}"
                right = f"{next_trunc:<{col_width}}"
                sep = " | "
                lines.append(f"{left}{sep}{right}")
                idx += 2
            else:
                # Just delete
                left = f"{content_trunc:<{col_width}}"
                right = f"{'':<{col_width}}"
                sep = " < "  # or " - "
                lines.append(f"{left}{sep}{right}")
                idx += 1

        elif op.op_type == EditType.INSERT:
            # Just insert
            left = f"{'':<{col_width}}"
            right = f"{content_trunc:<{col_width}}"
            sep = " > "  # or " + "
            lines.append(f"{left}{sep}{right}")
            idx += 1

    return "\n".join(lines)
