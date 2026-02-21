from pathlib import Path

from src.db import CSVManager


def test_load_csv(sample_csv: str) -> None:
    db = CSVManager()
    db.load_csv(sample_csv)
    cols = db.get_columns()
    assert cols == ["id", "name", "score"]
    rows = db.query_data()
    assert len(rows) == 3


def test_load_empty_csv(empty_csv: str) -> None:
    db = CSVManager()
    # DuckDB 0.9+ might handle empty files by creating empty table or raising error.
    # If it raises, we catch it. If it doesn't, we expect empty columns or empty rows.
    try:
        db.load_csv(empty_csv)
        # It might create 'column0'
        assert len(db.query_data()) == 0
    except RuntimeError:
        pass  # This is also acceptable


def test_headers_only(headers_only_csv: str) -> None:
    db = CSVManager()
    db.load_csv(headers_only_csv)
    rows = db.query_data()
    assert len(rows) == 0


def test_query_filtering(sample_csv: str) -> None:
    db = CSVManager()
    db.load_csv(sample_csv)
    # Filter by score > 80
    rows = db.query_data(filter_expr="score > 80")
    # Alice(88), Bob(92). Charlie(79).
    assert len(rows) == 2
    # Verify rows contain Alice and Bob
    names = [r[2] for r in rows]  # _row_id, id, name, score. name is index 2.
    assert "Alice" in names
    assert "Bob" in names


def test_query_sorting(sample_csv: str) -> None:
    db = CSVManager()
    db.load_csv(sample_csv)
    # Sort by score DESC
    rows = db.query_data(sort_col="score", sort_asc=False)
    # Bob(92), Alice(88), Charlie(79)
    assert rows[0][2] == "Bob"
    assert rows[1][2] == "Alice"
    assert rows[2][2] == "Charlie"


def test_update_cell(sample_csv: str) -> None:
    db = CSVManager()
    db.load_csv(sample_csv)
    rows = db.query_data()
    first_row_id = rows[0][0]

    db.update_cell(int(first_row_id), "score", "99")

    rows = db.query_data(filter_expr=f"_row_id = {first_row_id}")
    assert str(rows[0][3]) == "99"  # score is index 3


def test_export_csv(sample_csv: str, tmp_path: Path) -> None:
    db = CSVManager()
    db.load_csv(sample_csv)
    export_path = tmp_path / "exported.csv"
    db.export_csv(str(export_path))

    assert export_path.exists()
    with open(export_path, "r") as f:
        content = f.read()
        assert "Alice" in content


def test_stats(sample_csv: str) -> None:
    db = CSVManager()
    db.load_csv(sample_csv)
    stats = db.get_stats()
    # Score should have stats.
    # Depending on inferred type. DuckDB infers integers.
    assert "score" in stats
    assert stats["score"]["min"] == 79
    assert stats["score"]["max"] == 92
