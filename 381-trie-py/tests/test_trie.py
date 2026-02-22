import pytest

from trie import Trie


def test_trie_insert_search():
    trie = Trie()
    trie.insert("apple", 10)
    assert trie.search("apple") is True
    assert trie.search("app") is False
    assert trie.get("apple") == 10

    with pytest.raises(KeyError):
        trie.get("app")


def test_trie_starts_with():
    trie = Trie()
    trie.insert("apple")
    assert trie.starts_with("app") is True
    assert trie.starts_with("apl") is False
    assert trie.starts_with("apple") is True
    assert trie.starts_with("") is True  # All words start with empty prefix


def test_trie_delete():
    trie = Trie()
    trie.insert("apple")
    trie.insert("app")

    assert trie.search("apple") is True
    assert trie.search("app") is True

    # Delete 'apple', 'app' should remain
    assert trie.delete("apple") is True
    assert trie.search("apple") is False
    assert trie.search("app") is True

    # Delete 'app'
    assert trie.delete("app") is True
    assert trie.search("app") is False

    # Delete non-existent
    assert trie.delete("banana") is False


def test_trie_delete_nested_pruning():
    trie = Trie()
    trie.insert("a")
    trie.insert("ab")

    # Delete 'ab', 'a' should remain
    trie.delete("ab")
    assert trie.search("a") is True
    assert trie.search("ab") is False

    # Delete 'a'
    trie.delete("a")
    assert trie.search("a") is False
    # Root should still be there but empty children


def test_autocomplete():
    trie = Trie()
    trie.insert("apple", 10)
    trie.insert("appetizer", 5)
    trie.insert("application", 15)
    trie.insert("banana", 20)

    results = trie.autocomplete("app")
    # Expected: application (15), apple (10), appetizer (5)
    assert len(results) == 3
    assert results[0][0] == "application"
    assert results[1][0] == "apple"
    assert results[2][0] == "appetizer"

    # Limit
    results_limit = trie.autocomplete("app", limit=2)
    assert len(results_limit) == 2
    assert results_limit[0][0] == "application"

    # No match
    assert trie.autocomplete("z") == []


def test_autocomplete_unicode():
    trie = Trie()
    trie.insert("りんご", 1)
    trie.insert("りんかい", 2)

    results = trie.autocomplete("りん")
    assert len(results) == 2
    assert results[0][0] == "りんかい"
    assert results[1][0] == "りんご"


def test_serialization():
    trie = Trie()
    trie.insert("apple", 100)
    trie.insert("banana", 200)

    data = trie.to_dict()
    trie2 = Trie.from_dict(data)

    assert trie2.search("apple") is True
    assert trie2.get("apple") == 100
    assert trie2.search("banana") is True
    assert trie2.get("banana") == 200


def test_insert_empty_string():
    trie = Trie()
    trie.insert("", 1)
    assert trie.search("") is True
    assert trie.get("") == 1

    trie.delete("")
    assert trie.search("") is False


def test_autocomplete_sorting_error():
    trie = Trie()
    trie.insert("a", 1)
    trie.insert("b", "string")  # Not comparable with int

    # Should not raise exception, just return unsorted (or partially sorted)
    results = trie.autocomplete("")
    assert len(results) == 2
    keys = {r[0] for r in results}
    assert "a" in keys
    assert "b" in keys
