from diff_lib.core import myers_diff
from diff_lib.models import EditType


def test_core_identical():
    a = "ABC"
    b = "ABC"
    edits = myers_diff(a, b)
    assert len(edits) == 3
    for op in edits:
        assert op.op_type == EditType.KEEP


def test_core_empty():
    a = ""
    b = ""
    edits = myers_diff(a, b)
    assert len(edits) == 0


def test_core_insertion():
    a = "A"
    b = "AB"
    edits = myers_diff(a, b)
    # Expected: KEEP A, INSERT B
    assert len(edits) == 2
    assert edits[0].op_type == EditType.KEEP
    assert edits[0].content == "A"
    assert edits[1].op_type == EditType.INSERT
    assert edits[1].content == "B"


def test_core_deletion():
    a = "AB"
    b = "A"
    edits = myers_diff(a, b)
    # Expected: KEEP A, DELETE B
    assert len(edits) == 2
    assert edits[0].op_type == EditType.KEEP
    assert edits[0].content == "A"
    assert edits[1].op_type == EditType.DELETE
    assert edits[1].content == "B"


def test_core_substitution():
    a = "A"
    b = "B"
    edits = myers_diff(a, b)
    # Expected: DELETE A, INSERT B (or INSERT B, DELETE A depending on implementation details, usually DELETE first for alignment?)
    # Myers usually prefers deletions then insertions if costs equal?
    # Actually, let's check content.
    ops = [op.op_type for op in edits]
    assert EditType.DELETE in ops
    assert EditType.INSERT in ops
