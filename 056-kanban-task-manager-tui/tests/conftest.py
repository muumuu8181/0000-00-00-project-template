import pytest

from kanban_tui.database import DatabaseManager


@pytest.fixture
def db_manager(tmp_path):
    db_file = tmp_path / "test.db"
    manager = DatabaseManager(db_path=str(db_file))
    manager.init_db()
    return manager
