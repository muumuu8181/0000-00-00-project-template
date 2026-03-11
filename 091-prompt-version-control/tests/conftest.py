import os

import pytest

from src.core import PromptVersionControl


@pytest.fixture
def temp_db():
    db_path = "test_pytest.db"
    if os.path.exists(db_path):
        os.remove(db_path)

    yield db_path

    if os.path.exists(db_path):
        os.remove(db_path)


@pytest.fixture
def pvc(temp_db):
    pvc = PromptVersionControl(temp_db)
    pvc.init()
    return pvc
