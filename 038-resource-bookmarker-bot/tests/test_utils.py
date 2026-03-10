import pytest
from src.utils import extract_urls, fetch_page_title
from unittest.mock import MagicMock, AsyncMock, patch


def test_extract_urls():
    text = "Check this out https://example.com and http://google.com/foo"
    urls = extract_urls(text)
    assert len(urls) == 2
    assert "https://example.com" in urls
    assert "http://google.com/foo" in urls


def test_extract_urls_no_url():
    text = "Hello world"
    urls = extract_urls(text)
    assert len(urls) == 0


def test_extract_urls_www():
    text = "Go to www.example.com"
    urls = extract_urls(text)
    assert "www.example.com" in urls


@pytest.mark.asyncio
async def test_fetch_page_title_success():
    with patch("aiohttp.ClientSession") as MockSession:
        mock_session_instance = AsyncMock()
        MockSession.return_value.__aenter__.return_value = mock_session_instance

        # Fix: session.get() returns a context manager, not a coroutine
        mock_session_instance.get = MagicMock()
        mock_get_ctx = AsyncMock()
        mock_session_instance.get.return_value = mock_get_ctx

        mock_response = AsyncMock()
        mock_response.status = 200

        # Mock content.read()
        mock_content = MagicMock()
        mock_content.read = AsyncMock(
            return_value=b"<html><head><title>Test Title</title></head></html>"
        )
        mock_response.content = mock_content

        mock_get_ctx.__aenter__.return_value = mock_response

        title = await fetch_page_title("http://example.com")
        assert title == "Test Title"


@pytest.mark.asyncio
async def test_fetch_page_title_fail():
    with patch("aiohttp.ClientSession") as MockSession:
        mock_session_instance = AsyncMock()
        MockSession.return_value.__aenter__.return_value = mock_session_instance

        # Fix: session.get() returns a context manager, not a coroutine
        mock_session_instance.get = MagicMock()
        mock_get_ctx = AsyncMock()
        mock_session_instance.get.return_value = mock_get_ctx

        mock_response = AsyncMock()
        mock_response.status = 404
        mock_get_ctx.__aenter__.return_value = mock_response

        title = await fetch_page_title("http://example.com")
        assert title is None


@pytest.mark.asyncio
async def test_fetch_page_title_exception():
    with patch("aiohttp.ClientSession", side_effect=Exception("Error")):
        title = await fetch_page_title("http://example.com")
        assert title is None
