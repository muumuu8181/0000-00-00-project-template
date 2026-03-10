import re
from typing import List, TypedDict

from .api import diff_lines
from .formatters import format_unified


class PatchApplyError(Exception):
    """Raised when a patch cannot be applied."""

    pass


class Hunk(TypedDict):
    orig_start: int
    orig_len: int
    new_start: int
    new_len: int
    lines: List[str]


def create_patch(original: str, new: str, context: int = 3) -> str:
    """
    Generates a unified diff patch between two strings.

    Args:
        original: The original text.
        new: The new text.
        context: Number of context lines.

    Returns:
        The unified diff string.
    """
    edits = diff_lines(original, new)
    return format_unified(edits, context_lines=context)


def apply_patch(original: str, patch: str) -> str:
    """
    Applies a unified diff patch to the original text.

    Args:
        original: The original text.
        patch: The unified diff string.

    Returns:
        The modified text.

    Raises:
        PatchApplyError: If the patch fails to apply (context mismatch or invalid format).
    """
    if not patch.strip():
        return original

    original_lines = original.splitlines(keepends=True)
    patch_lines = patch.splitlines(keepends=True)

    # Parse hunks
    hunks = _parse_patch(patch_lines)

    # Apply hunks
    # We construct the new content.
    # We assume hunks are ordered by original line number.

    result_lines: List[str] = []
    cursor = 0  # 0-based index in original_lines

    for hunk in hunks:
        start_line = hunk["orig_start"] - 1  # Convert to 0-based
        if hunk["orig_start"] == 0:
            start_line = 0

        # Check if hunks are out of order or overlapping
        if start_line < cursor:
            raise PatchApplyError(
                f"Hunks out of order or overlapping at line {hunk['orig_start']}"
            )

        # Copy lines before the hunk
        result_lines.extend(original_lines[cursor:start_line])
        cursor = start_line

        # Verify context and source lines
        expected_source = []
        new_content = []

        # Build what we expect to find in original
        # And what we want to put in result

        for line in hunk["lines"]:
            if not line:
                continue
            code = line[0]
            content = line[1:]

            if code == " ":
                expected_source.append(content)
                new_content.append(content)
            elif code == "-":
                expected_source.append(content)
            elif code == "+":
                new_content.append(content)
            # Ignore other lines (header? no, stripped in _parse_patch)

        # Verify match
        # Check if we have enough lines
        if cursor + len(expected_source) > len(original_lines):
            raise PatchApplyError(
                f"Unexpected end of file at line {cursor + 1}. Expected {len(expected_source)} lines."
            )

        actual_source = original_lines[cursor : cursor + len(expected_source)]

        # Normalize newlines for comparison?
        # Ideally exact match.
        # But splitlines(keepends=True) keeps newlines.
        # The patch might have stripped them or normalized them.
        # Let's assume exact match.

        for i, (exp, act) in enumerate(zip(expected_source, actual_source)):
            # Diff output usually has newlines.
            if exp != act:
                # Try checking without newline
                if exp.rstrip("\r\n") != act.rstrip("\r\n"):
                    raise PatchApplyError(
                        f"Context mismatch at line {cursor + 1 + i}.\nExpected: {repr(exp)}\nActual:   {repr(act)}"
                    )

        # Append new content
        result_lines.extend(new_content)
        cursor += len(expected_source)

    # Append remaining lines
    result_lines.extend(original_lines[cursor:])

    return "".join(result_lines)


def _parse_patch(lines: List[str]) -> List[Hunk]:
    hunks: List[Hunk] = []
    current_hunk: Hunk | None = None

    # Regex for hunk header: @@ -1,2 +3,4 @@
    header_re = re.compile(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@")

    idx = 0
    while idx < len(lines):
        line = lines[idx]
        if line.startswith("---") or line.startswith("+++"):
            idx += 1
            continue

        match = header_re.match(line)
        if match:
            if current_hunk:
                hunks.append(current_hunk)

            orig_start = int(match.group(1))
            orig_len = int(match.group(2)) if match.group(2) else 1
            new_start = int(match.group(3))
            new_len = int(match.group(4)) if match.group(4) else 1

            # Handling 0 length (empty file add/del)
            # If orig_len is 0, orig_start is usually position before insertion.

            current_hunk = {
                "orig_start": orig_start,
                "orig_len": orig_len,
                "new_start": new_start,
                "new_len": new_len,
                "lines": [],
            }
            idx += 1
            continue

        if current_hunk:
            # Check if line is part of hunk
            if line.startswith(" ") or line.startswith("+") or line.startswith("-"):
                current_hunk["lines"].append(line)
            elif line.startswith("\\ No newline"):
                # Handle "No newline at end of file"
                # Usually means the previous line didn't have \n.
                # We need to strip \n from the last line of current_hunk['lines']?
                if current_hunk["lines"]:
                    last_line = current_hunk["lines"][-1]
                    current_hunk["lines"][-1] = last_line.rstrip("\n")  # Remove newline
            else:
                # End of hunk (maybe next header or garbage)
                # But usually we consume lines until next hunk
                pass

        idx += 1

    if current_hunk:
        hunks.append(current_hunk)

    return hunks
