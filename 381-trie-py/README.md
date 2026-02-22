# Trie-Py

A Python library implementing a standard Trie (Prefix Tree) and a Compressed Trie (Radix Tree/Patricia Trie).
Optimized for efficient prefix search, autocomplete, and string storage.

## Features

- **Standard Trie**:
  - Insert, Search, Delete
  - Prefix Search (`starts_with`)
  - Autocomplete with Ranking (values)
  - Serialization (JSON-compatible dict)

- **Compressed Trie**:
  - Memory-efficient variant (merges nodes with single children)
  - Same API as Standard Trie
  - Efficient storage for sparse datasets

## Installation

```bash
pip install trie-py
```

(Or clone and install locally)

```bash
git clone https://github.com/yourusername/381-trie-py.git
cd 381-trie-py
pip install .
```

## Usage

### Standard Trie

```python
from trie import Trie

trie = Trie()

# Insert with optional value (score/rank)
trie.insert("apple", 10)
trie.insert("appetizer", 5)
trie.insert("application", 15)

# Search
print(trie.search("apple"))  # True
print(trie.get("apple"))     # 10

# Prefix Search
print(trie.starts_with("app"))  # True

# Autocomplete (sorted by value descending)
results = trie.autocomplete("app", limit=5)
# [('application', 15), ('apple', 10), ('appetizer', 5)]
print(results)

# Delete
trie.delete("apple")
```

### Compressed Trie

Use `CompressedTrie` for better memory usage when storing long strings with common prefixes or long unique suffixes.

```python
from trie import CompressedTrie

trie = CompressedTrie()
trie.insert("apple")
trie.insert("apricot")

# Internal structure will merge common paths ("ap") and suffixes
print(trie.search("apple")) # True
```

## API

### `Trie` / `CompressedTrie`

- `insert(key: str, value: Any = None) -> None`: Inserts a key with an optional value.
- `search(key: str) -> bool`: Returns True if the key exists.
- `get(key: str) -> Any`: Returns the value associated with the key. Raises `KeyError` if not found.
- `starts_with(prefix: str) -> bool`: Returns True if any key starts with the prefix.
- `delete(key: str) -> bool`: Deletes a key. Returns True if deleted, False if not found.
- `autocomplete(prefix: str, limit: int | None = 10) -> list[tuple[str, Any]]`: Returns a list of `(key, value)` tuples starting with `prefix`, sorted by value (descending).
- `to_dict() -> dict`: Serializes the trie to a dictionary.
- `from_dict(data: dict) -> Trie`: Deserializes a dictionary to a Trie.

## License

MIT
