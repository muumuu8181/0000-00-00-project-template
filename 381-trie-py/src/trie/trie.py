from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass
class TrieNode:
    """
    A node in the Trie.
    """

    children: dict[str, TrieNode] = field(default_factory=dict)
    value: Any = None
    is_end_of_word: bool = False

    def to_dict(self) -> dict[str, Any]:
        """
        Serialize the node and its children to a dictionary.
        """
        return {
            "value": self.value,
            "is_end_of_word": self.is_end_of_word,
            "children": {k: v.to_dict() for k, v in self.children.items()},
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> TrieNode:
        """
        Deserialize a dictionary to a TrieNode.
        """
        node = cls(
            value=data.get("value"),
            is_end_of_word=data.get("is_end_of_word", False),
        )
        children_data = data.get("children", {})
        for k, v in children_data.items():
            node.children[k] = cls.from_dict(v)
        return node


class Trie:
    """
    A standard Trie (Prefix Tree) implementation.
    """

    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, key: str, value: Any = None) -> None:
        """
        Inserts a key into the trie.

        Args:
            key: The word/key to insert.
            value: Optional value associated with the key (used for ranking).
        """
        node = self.root
        for char in key:
            if char not in node.children:
                node.children[char] = TrieNode()
            node = node.children[char]
        node.is_end_of_word = True
        node.value = value

    def search(self, key: str) -> bool:
        """
        Checks if a key exists in the trie.

        Args:
            key: The key to search for.

        Returns:
            True if the key exists, False otherwise.
        """
        node = self._find_node(key)
        return node is not None and node.is_end_of_word

    def get(self, key: str) -> Any:
        """
        Retrieves the value associated with a key.

        Args:
            key: The key to look up.

        Returns:
            The value associated with the key if found, else None.
            (Note: If None was stored as value, returns None)

        Raises:
            KeyError: If the key does not exist.
        """
        node = self._find_node(key)
        if node and node.is_end_of_word:
            return node.value
        raise KeyError(f"Key '{key}' not found in Trie")

    def starts_with(self, prefix: str) -> bool:
        """
        Checks if there is any key in the trie that starts with the given prefix.

        Args:
            prefix: The prefix to check.

        Returns:
            True if such a key exists, False otherwise.
        """
        node = self._find_node(prefix)
        return node is not None

    def delete(self, key: str) -> bool:
        """
        Deletes a key from the trie.

        Args:
            key: The key to delete.

        Returns:
            True if the key was deleted, False if it didn't exist.
        """

        # Recursive approach is often cleaner for deletion to prune nodes
        def _delete(node: TrieNode, key: str, depth: int) -> bool:
            if depth == len(key):
                if not node.is_end_of_word:
                    return False  # Key not found
                node.is_end_of_word = False
                node.value = None
                return len(node.children) == 0  # Return True if node is unused

            char = key[depth]
            if char not in node.children:
                return False  # Key not found

            should_delete_child = _delete(node.children[char], key, depth + 1)

            if should_delete_child:
                del node.children[char]
                # Return True if this node is also unused
                return len(node.children) == 0 and not node.is_end_of_word

            return False

        # We don't delete the root, but we start recursion from it
        if not key:
            if self.root.is_end_of_word:
                self.root.is_end_of_word = False
                self.root.value = None
                return True
            return False

        # Check existence first to simplify the return logic wrapper?
        # The recursive function returns "should parent delete me".
        # We need to know if deletion actually happened.

        # Simpler non-recursive check first to ensure existence?
        if not self.search(key):
            return False

        _delete(self.root, key, 0)
        return True

    def autocomplete(
        self, prefix: str, limit: int | None = 10
    ) -> list[tuple[str, Any]]:
        """
        Returns a list of keys (and their values) that start with the prefix.
        The results are sorted by value (descending) if values are comparable.

        Args:
            prefix: The prefix to search for.
            limit: Maximum number of results to return. None for all.

        Returns:
            A list of tuples (key, value).
        """
        node = self._find_node(prefix)
        if not node:
            return []

        results: list[tuple[str, Any]] = []

        # DFS to find all words
        stack: list[tuple[TrieNode, str]] = [(node, prefix)]

        while stack:
            curr, path = stack.pop()
            if curr.is_end_of_word:
                results.append((path, curr.value))

            for char, child in curr.children.items():
                stack.append((child, path + char))

        # Sort by value if possible. We assume values are comparable.
        # (e.g. numbers for rank).
        # If values are None or not comparable, this might raise.
        # We'll try to sort, but handle potential errors or just don't sort
        # if values are None.
        try:
            results.sort(key=lambda x: x[1] if x[1] is not None else 0, reverse=True)
        except TypeError:
            # Values might not be comparable
            pass

        if limit is not None:
            return results[:limit]
        return results

    def _find_node(self, prefix: str) -> TrieNode | None:
        node = self.root
        for char in prefix:
            if char not in node.children:
                return None
            node = node.children[char]
        return node

    def to_dict(self) -> dict[str, Any]:
        """
        Serialize the trie to a dictionary.
        """
        return self.root.to_dict()

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Trie:
        """
        Deserialize a dictionary to a Trie.
        """
        trie = cls()
        trie.root = TrieNode.from_dict(data)
        return trie
