from pathlib import Path
from typing import Callable, List

import pytest


@pytest.fixture
def create_duplicates(
    tmp_path: Path,
) -> Callable[[bytes, int, str], List[Path]]:
    def _create_duplicates(
        content: bytes, count: int, prefix: str = "file"
    ) -> List[Path]:
        files = []
        for i in range(count):
            p = tmp_path / f"{prefix}_{i}.txt"
            p.write_bytes(content)
            files.append(p)
        return files

    return _create_duplicates
