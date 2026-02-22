from diff_lib.api import diff_lines, diff_chars
from diff_lib.models import EditType


def test_diff_lines_simple():
    text1 = "line1\nline2\nline3\n"
    text2 = "line1\nline2_mod\nline3\n"

    edits = diff_lines(text1, text2)

    # Expected: KEEP line1, DELETE line2, INSERT line2_mod, KEEP line3
    assert len(edits) == 4
    assert edits[0].op_type == EditType.KEEP
    assert edits[1].op_type == EditType.DELETE
    assert edits[1].content == "line2\n"
    assert edits[2].op_type == EditType.INSERT
    assert edits[2].content == "line2_mod\n"
    assert edits[3].op_type == EditType.KEEP


def test_diff_lines_multiline_insertion():
    text1 = "line1\n"
    text2 = "line1\nline2\nline3\n"

    edits = diff_lines(text1, text2)

    assert edits[0].op_type == EditType.KEEP
    assert edits[1].op_type == EditType.INSERT
    assert edits[2].op_type == EditType.INSERT


def test_diff_chars_simple():
    text1 = "ABC"
    text2 = "ADC"

    edits = diff_chars(text1, text2)

    # A, DELETE B, INSERT D, C
    # Or A, INSERT D, DELETE B, C

    types = [op.op_type for op in edits]
    assert types[0] == EditType.KEEP
    assert types[-1] == EditType.KEEP
    assert EditType.DELETE in types
    assert EditType.INSERT in types
