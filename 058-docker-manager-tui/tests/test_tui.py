from unittest.mock import MagicMock

import pytest

from src.tui import DockerApp


@pytest.mark.asyncio
async def test_app_startup(mocker):
    """Test that the app starts up and loads containers."""
    # Mock the DockerClient used in the App
    mock_client_cls = mocker.patch("src.tui.DockerClient")
    mock_client_instance = mock_client_cls.return_value

    # Mock list_containers
    mock_container = MagicMock()
    mock_container.short_id = "123"
    mock_container.name = "test-c"
    mock_container.status = "running"
    mock_container.image.tags = ["img:latest"]
    mock_container.attrs = {"State": {"Status": "running"}}
    mock_client_instance.list_containers.return_value = [mock_container]

    app = DockerApp()
    async with app.run_test():
        # Check if the table is populated
        table = app.query_one("#containers")
        assert table.row_count == 1

        # Verify content
        row = table.get_row_at(0)
        assert row[0] == "123"
        assert row[1] == "test-c"


@pytest.mark.asyncio
async def test_switch_views(mocker):
    """Test switching between views."""
    mock_client_cls = mocker.patch("src.tui.DockerClient")
    mock_client_instance = mock_client_cls.return_value

    # Mock lists to avoid errors
    mock_client_instance.list_containers.return_value = []
    mock_client_instance.list_images.return_value = []
    mock_client_instance.list_volumes.return_value = []

    app = DockerApp()
    async with app.run_test() as pilot:
        # Initial view is containers
        switcher = app.query_one("#switcher")
        assert switcher.current == "containers"

        # Click Images button
        await pilot.click("#btn-images")
        assert switcher.current == "images"

        # Click Volumes button
        await pilot.click("#btn-volumes")
        assert switcher.current == "volumes"


@pytest.mark.asyncio
async def test_logs_action(mocker):
    """Test the logs action opens the log screen."""
    mock_client_cls = mocker.patch("src.tui.DockerClient")
    mock_client_instance = mock_client_cls.return_value

    mock_container = MagicMock()
    mock_container.short_id = "123"
    mock_container.id = "long-id-123"
    mock_container.name = "test-c"
    mock_container.status = "running"
    mock_container.image.tags = ["img:latest"]
    mock_container.attrs = {"State": {"Status": "running"}}
    mock_client_instance.list_containers.return_value = [mock_container]
    mock_client_instance.get_logs.return_value = "Log content"

    app = DockerApp()
    async with app.run_test() as pilot:
        # Select the row (although initially no row selected, we can try to select it
        # or just rely on default focus if row exists)
        table = app.query_one("#containers")
        table.move_cursor(row=0)

        # Trigger logs action
        await app.action_view_logs()
        await pilot.pause()

        # Check if screen is pushed
        assert len(app.screen_stack) == 2  # Main screen + LogScreen
        assert "LogScreen" in str(type(app.screen_stack[-1]))


@pytest.mark.asyncio
async def test_remove_volume(mocker):
    """Test removing a volume from the TUI."""
    mock_client_cls = mocker.patch("src.tui.DockerClient")
    mock_client_instance = mock_client_cls.return_value

    mock_client_instance.list_containers.return_value = []
    mock_client_instance.list_images.return_value = []

    mock_vol = MagicMock()
    mock_vol.name = "test-vol"
    mock_vol.attrs = {"Driver": "local", "Mountpoint": "/path"}
    mock_client_instance.list_volumes.return_value = [mock_vol]

    app = DockerApp()
    async with app.run_test() as pilot:
        await pilot.click("#btn-volumes")

        table = app.query_one("#volumes")
        table.move_cursor(row=0)

        await app.action_remove_item()
        await pilot.pause()

        mock_client_instance.remove_volume.assert_called_with("test-vol", force=True)


@pytest.mark.asyncio
async def test_inspect_image(mocker):
    """Test inspecting an image."""
    mock_client_cls = mocker.patch("src.tui.DockerClient")
    mock_client_instance = mock_client_cls.return_value

    mock_client_instance.list_containers.return_value = []
    mock_client_instance.list_volumes.return_value = []

    mock_img = MagicMock()
    mock_img.id = "img-123"
    mock_img.short_id = "123"
    mock_img.tags = ["img:latest"]
    mock_img.attrs = {"Size": 1024 * 1024}
    mock_client_instance.list_images.return_value = [mock_img]
    mock_client_instance.get_image.return_value = mock_img

    app = DockerApp()
    async with app.run_test() as pilot:
        await pilot.click("#btn-images")

        table = app.query_one("#images")
        table.move_cursor(row=0)

        await app.action_inspect_item()
        await pilot.pause()

        assert len(app.screen_stack) == 2
        assert "InspectScreen" in str(type(app.screen_stack[-1]))
