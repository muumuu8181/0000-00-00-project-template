import pytest
from src.core.diff_engine import DiffEngine


@pytest.fixture
def diff_engine():
    return DiffEngine()


def test_compute_diff_simple(diff_engine):
    text1 = "hello\nworld"
    text2 = "hello\npython"
    diffs = diff_engine.compute_diff(text1, text2)
    # Expect: Equal "hello\n", Delete "world", Insert "python"
    # Or modification.
    assert len(diffs) > 0
    # Check that reconstruct works (diff_match_patch property)
    # text1 -> text2 via diffs
    # But diffs here are high level?
    # No, diffs are (op, text).
    # Reconstruct:
    reconstructed = ""
    for op, text in diffs:
        if op != -1:
            reconstructed += text
    assert reconstructed == text2


def test_generate_side_by_side_equal(diff_engine):
    text = "line1\nline2"
    diffs = diff_engine.compute_diff(text, text)
    rows = diff_engine.generate_side_by_side(diffs)

    assert len(rows) == 2
    assert rows[0]["left_no"] == 1
    assert rows[0]["right_no"] == 1
    assert rows[0]["left_text"] == "line1"
    assert rows[0]["right_text"] == "line1"
    assert rows[1]["left_text"] == "line2"


def test_generate_side_by_side_modification(diff_engine):
    text1 = "A\nB\nC"
    text2 = "A\nD\nC"
    diffs = diff_engine.compute_diff(text1, text2)
    rows = diff_engine.generate_side_by_side(diffs)

    # Expected:
    # 1: A | A
    # 2: B | D (Aligned modification)
    # 3: C | C

    assert len(rows) == 3
    assert rows[1]["left_text"] == "B"
    assert rows[1]["right_text"] == "D"
    assert rows[1]["left_no"] == 2
    assert rows[1]["right_no"] == 2


def test_generate_side_by_side_insert_delete_misaligned_length(diff_engine):
    text1 = "A\nB"
    text2 = "A\nC\nD\nE"
    diffs = diff_engine.compute_diff(text1, text2)
    rows = diff_engine.generate_side_by_side(diffs)

    # Expected:
    # 1: A | A
    # 2: B | C
    # 3:   | D
    # 4:   | E

    # Row 1
    assert rows[0]["left_text"] == "A"

    # Row 2 (Modification B->C)
    assert rows[1]["left_text"] == "B"
    assert rows[1]["right_text"] == "C"

    # Row 3 (Insert D)
    assert rows[2]["left_text"] is None
    assert rows[2]["right_text"] == "D"

    # Row 4 (Insert E)
    assert rows[3]["left_text"] is None
    assert rows[3]["right_text"] == "E"


def test_empty_files(diff_engine):
    diffs = diff_engine.compute_diff("", "")
    rows = diff_engine.generate_side_by_side(diffs)
    assert len(rows) == 0


def test_one_empty_file(diff_engine):
    text1 = "A"
    text2 = ""
    diffs = diff_engine.compute_diff(text1, text2)
    rows = diff_engine.generate_side_by_side(diffs)
    assert len(rows) == 1
    assert rows[0]["left_text"] == "A"
    assert rows[0]["right_text"] is None
