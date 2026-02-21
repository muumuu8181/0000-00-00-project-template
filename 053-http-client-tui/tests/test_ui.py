import pytest

from src.tui import HTTPClientApp


@pytest.mark.asyncio
async def test_app_instantiation() -> None:
    app = HTTPClientApp()
    assert app is not None
