def test_add_bookmark(db):
    bookmark_id = db.add_bookmark(
        1, 100, 200, "http://example.com", "Example", ["tag1", "tag2"]
    )
    assert bookmark_id > 0

    b = db.get_bookmark(bookmark_id)
    assert b is not None
    assert b["url"] == "http://example.com"
    assert b["title"] == "Example"
    assert b["tags"] == "tag1,tag2"


def test_search_bookmarks(db):
    db.add_bookmark(1, 100, 200, "http://example.com", "Python Guide", ["python"])
    db.add_bookmark(1, 100, 201, "http://google.com", "Search Engine", ["tool"])

    results = db.search_bookmarks("Python")
    assert len(results) == 1
    assert results[0]["title"] == "Python Guide"

    results = db.search_bookmarks("tool")
    assert len(results) == 1
    assert results[0]["title"] == "Search Engine"


def test_get_recent_bookmarks(db):
    for i in range(15):
        db.add_bookmark(1, 100, i, f"http://example.com/{i}", f"Title {i}", [])

    recent = db.get_recent_bookmarks(10)
    assert len(recent) == 10
    # Should be reverse chronological order (latest first)
    assert recent[0]["title"] == "Title 14"


def test_delete_bookmark(db):
    bookmark_id = db.add_bookmark(1, 100, 200, "http://example.com", "Example", [])
    success = db.delete_bookmark(bookmark_id, 1)
    assert success is True
    assert db.get_bookmark(bookmark_id) is None


def test_delete_bookmark_wrong_user(db):
    bookmark_id = db.add_bookmark(1, 100, 200, "http://example.com", "Example", [])
    success = db.delete_bookmark(bookmark_id, 2)  # Wrong user
    assert success is False
    assert db.get_bookmark(bookmark_id) is not None


def test_get_bookmark_non_existent(db):
    assert db.get_bookmark(999) is None
