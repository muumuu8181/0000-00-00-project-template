import pytest
import os
import tempfile
from src.db import Database
from src.models import Example


@pytest.fixture
def temp_db():
    fd, path = tempfile.mkstemp()
    os.close(fd)
    db = Database(path)
    yield db
    os.unlink(path)


@pytest.fixture
def sample_example():
    return Example(
        input_text="Hello",
        output_text="Hola",
        tags=["translation"],
        embedding=[0.1, 0.2, 0.3],
    )
