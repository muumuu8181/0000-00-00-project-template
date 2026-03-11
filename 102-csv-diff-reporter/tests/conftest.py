from pathlib import Path
from typing import Generator, Tuple

import duckdb
import pandas as pd
import pytest


@pytest.fixture
def db_conn() -> Generator[duckdb.DuckDBPyConnection, None, None]:
    conn = duckdb.connect(":memory:")
    yield conn
    conn.close()

@pytest.fixture
def sample_csv_files(tmp_path: Path) -> Tuple[Path, Path]:
    f1 = tmp_path / "file1.csv"
    f2 = tmp_path / "file2.csv"

    # File 1: Base
    df1 = pd.DataFrame({
        "id": [1, 2, 3, 4],
        "name": ["Alice", "Bob", "Charlie", "David"],
        "age": [25, 30, 35, 40]
    })
    df1.to_csv(f1, index=False)

    # File 2: Comparison
    # 1: Same
    # 2: Changed name ("Robert")
    # 3: Removed
    # 4: Same
    # 5: Added ("Eve")
    df2 = pd.DataFrame({
        "id": [1, 2, 4, 5],
        "name": ["Alice", "Robert", "David", "Eve"],
        "age": [25, 30, 40, 45]
    })
    df2.to_csv(f2, index=False)

    return f1, f2
