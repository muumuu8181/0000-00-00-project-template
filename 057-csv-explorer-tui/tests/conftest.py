import csv
import os
from typing import Generator

import pytest

SAMPLE_CSV = "test_sample.csv"


@pytest.fixture
def sample_csv() -> Generator[str, None, None]:
    with open(SAMPLE_CSV, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["id", "name", "score"])
        writer.writerow(["1", "Alice", "88"])
        writer.writerow(["2", "Bob", "92"])
        writer.writerow(["3", "Charlie", "79"])
    yield SAMPLE_CSV
    if os.path.exists(SAMPLE_CSV):
        os.remove(SAMPLE_CSV)


@pytest.fixture
def empty_csv() -> Generator[str, None, None]:
    path = "test_empty.csv"
    open(path, "w").close()
    yield path
    if os.path.exists(path):
        os.remove(path)


@pytest.fixture
def headers_only_csv() -> Generator[str, None, None]:
    path = "test_headers.csv"
    with open(path, "w") as f:
        f.write("col1,col2\n")
    yield path
    if os.path.exists(path):
        os.remove(path)
