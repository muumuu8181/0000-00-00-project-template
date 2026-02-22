from trie import CompressedTrie


def test_compressed_insert_search():
    trie = CompressedTrie()
    trie.insert("apple", 10)
    assert trie.search("apple") is True
    assert trie.get("apple") == 10

    # "app" shouldn't exist as a word yet
    assert trie.search("app") is False

    # Insert "app", should split edge "apple" -> "app" -> "le"
    trie.insert("app", 5)
    assert trie.search("app") is True
    assert trie.get("app") == 5
    assert trie.search("apple") is True
    assert trie.get("apple") == 10


def test_compressed_insert_branching():
    trie = CompressedTrie()
    trie.insert("apple")
    trie.insert("apricot")
    # Should share "ap"
    # "ap" -> "ple"
    #      -> "ricot"

    assert trie.search("apple") is True
    assert trie.search("apricot") is True
    assert trie.search("ap") is False  # "ap" itself not inserted

    # Internal structure check (white-box testing) is tricky without exposing internals,
    # but behaviors confirm it.


def test_compressed_starts_with():
    trie = CompressedTrie()
    trie.insert("apple")

    assert trie.starts_with("app") is True
    assert trie.starts_with("apple") is True
    assert trie.starts_with("appl") is True
    assert trie.starts_with("a") is True
    assert trie.starts_with("b") is False
    assert trie.starts_with("applepie") is False


def test_compressed_delete():
    trie = CompressedTrie()
    trie.insert("apple")
    trie.insert("app")

    # Delete leaf "apple" (or rather, the "le" suffix node)
    assert trie.delete("apple") is True
    assert trie.search("apple") is False
    assert trie.search("app") is True

    # Delete "app"
    assert trie.delete("app") is True
    assert trie.search("app") is False


def test_compressed_delete_merge():
    trie = CompressedTrie()
    trie.insert("apple")  # "apple" edge
    trie.insert("apricot")  # split to "ap" -> "ple", "ricot"

    trie.delete("apricot")
    assert trie.search("apricot") is False
    assert trie.search("apple") is True

    # Ideally "ap" and "ple" merge back to "apple"
    # We can check by inspecting children count of root if we want,
    # or just trust behavior.
    assert len(trie.root.children) == 1
    edge = list(trie.root.children.keys())[0]
    assert edge == "apple"


def test_compressed_autocomplete():
    trie = CompressedTrie()
    trie.insert("apple", 10)
    trie.insert("appetizer", 5)
    trie.insert("application", 15)
    trie.insert("banana", 20)

    # Search "app" -> should find all 3
    results = trie.autocomplete("app")
    assert len(results) == 3
    assert results[0][0] == "application"

    # Search "appl" -> "apple", "application"
    results = trie.autocomplete("appl")
    assert len(results) == 2

    # Search "ban" -> "banana"
    results = trie.autocomplete("ban")
    assert len(results) == 1
    assert results[0][0] == "banana"


def test_compressed_autocomplete_unicode():
    trie = CompressedTrie()
    trie.insert("りんご", 1)
    trie.insert("りんかい", 2)

    results = trie.autocomplete("りん")
    assert len(results) == 2


def test_compressed_serialization():
    trie = CompressedTrie()
    trie.insert("test", 123)

    data = trie.to_dict()
    trie2 = CompressedTrie.from_dict(data)

    assert trie2.search("test") is True
    assert trie2.get("test") == 123


def test_common_prefix_internal():
    trie = CompressedTrie()
    assert trie._common_prefix_len("apple", "apricot") == 2
    assert trie._common_prefix_len("apple", "apple") == 5
    assert trie._common_prefix_len("apple", "banana") == 0


def test_insert_empty_string_compressed():
    trie = CompressedTrie()
    trie.insert("", 100)
    assert trie.search("") is True
    assert trie.get("") == 100

    trie.delete("")
    assert trie.search("") is False


def test_compressed_autocomplete_limit_and_error():
    trie = CompressedTrie()
    trie.insert("a", 1)
    trie.insert("b", "string")  # Not comparable

    # Should handle error gracefully
    results = trie.autocomplete("")
    assert len(results) == 2

    # Test limit explicitly
    trie.insert("c", 2)
    results = trie.autocomplete("", limit=1)
    assert len(results) == 1
