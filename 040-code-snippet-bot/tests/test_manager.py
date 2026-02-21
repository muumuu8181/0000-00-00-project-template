import pytest

from src.manager import SnippetManager


@pytest.mark.asyncio
async def test_add_snippet(manager: SnippetManager) -> None:
    sid = await manager.add_snippet("code", "lang", "title", 1)
    assert sid > 0
    s = await manager.get_snippet(sid)
    assert s is not None
    assert s.code == "code"


@pytest.mark.asyncio
async def test_search_snippet(manager: SnippetManager) -> None:
    sid = await manager.add_snippet("foo", "text", "My Snippet", 1)
    results = await manager.search_snippets("Snippet")
    assert len(results) == 1
    assert results[0].title == "My Snippet"

    # Search by tag
    await manager.add_tag(sid, "urgent")
    results = await manager.search_snippets("urgent")
    assert len(results) >= 1
    assert any(r.id == sid for r in results)


@pytest.mark.asyncio
async def test_fork_snippet(manager: SnippetManager) -> None:
    sid = await manager.add_snippet("code", "lang", "title", 1)
    fid = await manager.fork_snippet(sid, 2)
    assert fid is not None
    fork = await manager.get_snippet(fid)
    assert fork is not None
    assert fork.parent_id == sid
    assert fork.author_id == 2
    assert "Fork of" in fork.title


@pytest.mark.asyncio
async def test_rate_snippet(manager: SnippetManager) -> None:
    sid = await manager.add_snippet("code", "lang", "title", 1)
    assert await manager.rate_snippet(sid, 5)
    s = await manager.get_snippet(sid)
    assert s is not None
    assert s.rating_sum == 5
    assert s.rating_count == 1

    # Boundary check
    assert not await manager.rate_snippet(sid, 6)
    assert not await manager.rate_snippet(sid, 0)


@pytest.mark.asyncio
async def test_add_tag(manager: SnippetManager) -> None:
    sid = await manager.add_snippet("code", "lang", "title", 1)
    await manager.add_tag(sid, "cool")
    tags = await manager.get_tags(sid)
    assert "cool" in tags
