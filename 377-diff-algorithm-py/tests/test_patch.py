import pytest
from diff_lib.patch import create_patch, apply_patch, PatchApplyError


def test_patch_round_trip_simple():
    orig = "line1\nline2\nline3\n"
    new = "line1\nline2_mod\nline3\n"

    patch = create_patch(orig, new)
    applied = apply_patch(orig, patch)

    assert applied == new


def test_patch_round_trip_insert():
    orig = "line1\n"
    new = "line1\nline2\n"

    patch = create_patch(orig, new)
    applied = apply_patch(orig, patch)

    assert applied == new


def test_patch_round_trip_delete():
    orig = "line1\nline2\n"
    new = "line1\n"

    patch = create_patch(orig, new)
    applied = apply_patch(orig, patch)

    assert applied == new


def test_patch_fail_context():
    orig = "line1\nline2\nline3\n"
    # Create patch for this orig
    patch = create_patch(orig, "line1\nline2_mod\nline3\n")

    # Try to apply to different text
    orig_diff = "line1\nline2_different\nline3\n"

    # Should fail because context "line2" (which is deleted) doesn't match "line2_different"
    # Or "line2" is strictly checked.
    # In unified diff:
    #  line1
    # -line2
    # +line2_mod
    #  line3

    # It checks "line1", "line2", "line3".
    # orig_diff has "line1", "line2_different", "line3".
    # line1 matches.
    # line2 mismatch.

    with pytest.raises(PatchApplyError):
        apply_patch(orig_diff, patch)


def test_patch_empty_file():
    orig = ""
    new = "line1\n"
    patch = create_patch(orig, new)
    applied = apply_patch(orig, patch)
    assert applied == new

    # Reverse
    patch_rev = create_patch(new, orig)
    applied_rev = apply_patch(new, patch_rev)
    assert applied_rev == orig


def test_patch_no_newline_at_end():
    # This is the tricky case.
    orig = "line1"
    new = "line1\nline2"

    # diff_lines splits "line1" -> ["line1"]? No.
    # "line1".splitlines(keepends=True) -> ["line1"]
    # "line1\nline2".splitlines(keepends=True) -> ["line1\n", "line2"]

    # Edit:
    # DELETE "line1"
    # INSERT "line1\n"
    # INSERT "line2"
    # Or KEEP "line1" (if we ignore newline difference?)
    # myers_diff compares exact strings. "line1" != "line1\n".
    # So it will likely produce:
    # -line1
    # +line1
    # +line2

    patch = create_patch(orig, new)
    applied = apply_patch(orig, patch)

    assert applied == new
