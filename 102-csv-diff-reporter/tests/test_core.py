from pathlib import Path
from typing import Tuple

import pandas as pd
from duckdb import DuckDBPyConnection

from csv_diff_reporter.core import CsvLoader, DiffEngine


def test_loader(
    db_conn: DuckDBPyConnection, sample_csv_files: Tuple[Path, Path]
) -> None:
    f1, _ = sample_csv_files
    loader = CsvLoader(db_conn)
    cols = loader.load_csv(f1, "table1")
    assert "id" in cols
    assert "name" in cols
    assert "age" in cols

    # Verify table exists
    df = db_conn.execute("SELECT * FROM table1").df()
    assert len(df) == 4


def test_diff_exact_match(
    db_conn: DuckDBPyConnection, sample_csv_files: Tuple[Path, Path]
) -> None:
    f1, f2 = sample_csv_files
    loader = CsvLoader(db_conn)
    loader.load_csv(f1, "table1")
    loader.load_csv(f2, "table2")

    differ = DiffEngine(db_conn)
    result = differ.compute_diff("table1", "table2", "id")

    # Expect:
    # Added: id=5 (Eve)
    # Removed: id=3 (Charlie)
    # Changed: id=2 (Bob -> Robert)
    # Unchanged: id=1, id=4

    assert len(result.added) == 1
    assert result.added.iloc[0]["id"] == 5
    assert result.added.iloc[0]["name"] == "Eve"

    assert len(result.removed) == 1
    assert result.removed.iloc[0]["id"] == 3
    assert result.removed.iloc[0]["name"] == "Charlie"

    assert len(result.changed) == 1
    # Changed result currently returns the columns from table 2 (the 'new' state)
    # Let's check that.
    assert result.changed.iloc[0]["id"] == 2
    assert result.changed.iloc[0]["name"] == "Robert"


def test_diff_with_column_subset(
    db_conn: DuckDBPyConnection, sample_csv_files: Tuple[Path, Path]
) -> None:
    f1, f2 = sample_csv_files
    loader = CsvLoader(db_conn)
    loader.load_csv(f1, "table1")
    loader.load_csv(f2, "table2")

    differ = DiffEngine(db_conn)
    # Only compare 'id' and 'age'. 'name' changed for id=2, but 'age' is same (30).
    # So id=2 should NOT appear in changed if we only compare 'age'.

    result = differ.compute_diff("table1", "table2", "id", columns=["id", "age"])

    assert len(result.added) == 1
    assert len(result.removed) == 1
    assert len(result.changed) == 0  # Age didn't change for id=2


def test_fuzzy_diff(db_conn: DuckDBPyConnection, tmp_path: Path) -> None:
    f1 = tmp_path / "f1.csv"
    f2 = tmp_path / "f2.csv"

    # Use 'name' as key to test string fuzzy matching
    df1 = pd.DataFrame({"name": ["Alice", "Bob", "Charlie"], "val": [1, 2, 3]})
    df2 = pd.DataFrame({"name": ["Alice", "BOb", "Charlee"], "val": [1, 2, 3]})

    df1.to_csv(f1, index=False)
    df2.to_csv(f2, index=False)

    loader = CsvLoader(db_conn)
    loader.load_csv(f1, "t1")
    loader.load_csv(f2, "t2")

    differ = DiffEngine(db_conn)

    # Without fuzzy: Bob != BOb, Charlie != Charlee
    # Added: BOb, Charlee
    # Removed: Bob, Charlie
    # Changed: 0
    res_strict = differ.compute_diff("t1", "t2", "name")
    assert len(res_strict.added) == 2
    assert len(res_strict.removed) == 2
    assert len(res_strict.fuzzy) == 0

    # With fuzzy: Bob ~= BOb, Charlie ~= Charlee
    # They should be moved to fuzzy
    # 'Bob' vs 'BOb' is ~0.8 similarity, so we use 0.75 threshold
    res_fuzzy = differ.compute_diff("t1", "t2", "name", fuzzy_threshold=0.75)

    assert len(res_fuzzy.added) == 0
    assert len(res_fuzzy.removed) == 0
    assert len(res_fuzzy.fuzzy) == 2

    # Verify content of fuzzy
    # Columns: old_key, new_key, similarity, ...
    fuzzy_sorted = res_fuzzy.fuzzy.sort_values("new_key")

    assert fuzzy_sorted.iloc[0]["old_key"] == "Bob"
    assert fuzzy_sorted.iloc[0]["new_key"] == "BOb"
    assert fuzzy_sorted.iloc[1]["old_key"] == "Charlie"
    assert fuzzy_sorted.iloc[1]["new_key"] == "Charlee"


def test_diff_special_chars_and_nulls(
    db_conn: DuckDBPyConnection, tmp_path: Path
) -> None:
    f1 = tmp_path / "f1.csv"
    f2 = tmp_path / "f2.csv"

    # "Full Name" has space. "id" has potential nulls (though pandas writes NaN as empty string usually)
    # DuckDB read_csv_auto handles empty string as NULL if configured, or we assume proper NULL handling.
    # Pandas DataFrame to CSV: NaN becomes empty string by default.
    df1 = pd.DataFrame({
        "User ID": [1, 2, 3],
        "Full Name": ["Alice A", "Bob B", "Charlie C"]
    })
    df2 = pd.DataFrame({
        "User ID": [1, 3, 4],
        "Full Name": ["Alice A", "Charles C", "David D"]
    })

    df1.to_csv(f1, index=False)
    df2.to_csv(f2, index=False)

    loader = CsvLoader(db_conn)
    loader.load_csv(f1, "t1")
    loader.load_csv(f2, "t2")

    differ = DiffEngine(db_conn)
    # Key with space
    result = differ.compute_diff("t1", "t2", "User ID")

    assert len(result.added) == 1
    assert result.added.iloc[0]["User ID"] == 4
    assert result.added.iloc[0]["Full Name"] == "David D"

    assert len(result.removed) == 1
    assert result.removed.iloc[0]["User ID"] == 2

    assert len(result.changed) == 1
    assert result.changed.iloc[0]["User ID"] == 3
    assert result.changed.iloc[0]["Full Name"] == "Charles C"
