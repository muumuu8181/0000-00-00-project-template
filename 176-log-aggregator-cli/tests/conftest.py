import os
import tempfile
from typing import Generator

import pytest


@pytest.fixture
def sample_log_file() -> Generator[str, None, None]:
    """Creates a temporary log file with mixed content."""
    content = """2023-10-27 10:00:00 INFO Started application
2023-10-27 10:00:01 DEBUG Initializing module X trace_id=abc-123
2023-10-27 10:00:02 ERROR Connection failed trace_id=abc-123
{"timestamp": "2023-10-27T10:00:03", "level": "INFO", "message": "Recovered", "trace_id": "def-456"}
"""  # noqa: E501
    with tempfile.NamedTemporaryFile(
        mode="w", delete=False, suffix=".log", encoding="utf-8"
    ) as f:
        f.write(content)
        path = f.name

    yield path

    if os.path.exists(path):
        os.remove(path)
