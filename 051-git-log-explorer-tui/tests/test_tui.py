import pytest
from unittest.mock import MagicMock
from src.tui import GitExplorerApp
from src.git_service import GitService, Result, CommitData


@pytest.mark.asyncio
async def test_app_startup():
    mock_service = MagicMock(spec=GitService)
    # Mock get_commits return
    mock_service.get_commits.return_value = Result.ok(
        [
            CommitData("hexsha1", "author1", "date1", "msg1", "summary1"),
            CommitData("hexsha2", "author2", "date2", "msg2", "summary2"),
        ]
    )

    app = GitExplorerApp(mock_service)
    async with app.run_test() as pilot:
        assert app.is_running

        # Check if table is populated
        table = app.query_one("#commit-table")
        assert table is not None

        # Wait for worker to finish
        await pilot.pause()

        assert len(app.commits) == 2
        assert table.row_count == 2
