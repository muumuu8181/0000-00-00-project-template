from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass
class CompressedTrieNode:
    children: dict[str, CompressedTrieNode] = field(default_factory=dict)
    value: Any = None
    is_end_of_word: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "value": self.value,
            "is_end_of_word": self.is_end_of_word,
            "children": {k: v.to_dict() for k, v in self.children.items()},
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> CompressedTrieNode:
        node = cls(
            value=data.get("value"),
            is_end_of_word=data.get("is_end_of_word", False),
        )
        children_data = data.get("children", {})
        for k, v in children_data.items():
            node.children[k] = cls.from_dict(v)
        return node


class CompressedTrie:
    """
    A Compressed Trie (Radix Tree / Patricia Trie) implementation.
    Edges are labeled with strings instead of single characters.
    """

    def __init__(self) -> None:
        self.root = CompressedTrieNode()

    def insert(self, key: str, value: Any = None) -> None:
        if not key:
            self.root.is_end_of_word = True
            self.root.value = value
            return

        node = self.root
        while key:
            # Find an edge that shares a common prefix
            found_edge = None
            for edge_label in node.children:
                common_len = self._common_prefix_len(key, edge_label)
                if common_len > 0:
                    found_edge = edge_label
                    break

            if not found_edge:
                # No common prefix, insert new edge
                node.children[key] = CompressedTrieNode(
                    is_end_of_word=True, value=value
                )
                return

            # Shared prefix found
            edge_label = found_edge
            child = node.children[edge_label]
            common_len = self._common_prefix_len(key, edge_label)

            if common_len == len(edge_label):
                # Full match of edge label, traverse down
                node = child
                key = key[common_len:]
                if not key:
                    # Key ended at this node
                    node.is_end_of_word = True
                    node.value = value
                    return
            else:
                # Partial match, need to split edge
                # Create intermediate node
                split_node = CompressedTrieNode()

                # Remove old edge
                del node.children[edge_label]

                # Add new edge with common prefix pointing to split_node
                common_prefix = edge_label[:common_len]
                node.children[common_prefix] = split_node

                # Add old child to split_node with remaining suffix
                suffix_edge = edge_label[common_len:]
                split_node.children[suffix_edge] = child

                # Handle the inserted key
                remaining_key = key[common_len:]
                if not remaining_key:
                    # The inserted key ends at the split_node
                    split_node.is_end_of_word = True
                    split_node.value = value
                else:
                    # The inserted key continues
                    split_node.children[remaining_key] = CompressedTrieNode(
                        is_end_of_word=True, value=value
                    )
                return

    def search(self, key: str) -> bool:
        node = self._find_node(key)
        return node is not None and node.is_end_of_word

    def get(self, key: str) -> Any:
        node = self._find_node(key)
        if node and node.is_end_of_word:
            return node.value
        raise KeyError(f"Key '{key}' not found in CompressedTrie")

    def _find_node(self, key: str) -> CompressedTrieNode | None:
        node = self.root
        while True:
            if not key:
                return node

            found_edge = None
            for edge_label in node.children:
                if key.startswith(edge_label):
                    found_edge = edge_label
                    break

            if not found_edge:
                return None

            node = node.children[found_edge]
            key = key[len(found_edge) :]

    def starts_with(self, prefix: str) -> bool:
        node = self.root
        while True:
            if not prefix:
                return True

            found_edge = None
            for edge_label in node.children:
                if prefix.startswith(edge_label):
                    # Prefix covers this edge, traverse down
                    found_edge = edge_label
                    break
                elif edge_label.startswith(prefix):
                    # Edge covers the remaining prefix, found it!
                    return True

            if not found_edge:
                return False

            node = node.children[found_edge]
            prefix = prefix[len(found_edge) :]

    def delete(self, key: str) -> bool:
        # Deletion is complex due to merging.
        # For this requirement, a simplified lazy delete (unset is_end) is often
        # acceptable, but to be "compressed", we should merge.
        # Let's implement recursive delete with merge.

        def _delete(node: CompressedTrieNode, key: str) -> bool:
            # Returns True if child should be removed from parent
            # (node is empty/useless)
            if not key:
                if not node.is_end_of_word:
                    return False
                node.is_end_of_word = False
                node.value = None
                return len(node.children) == 0

            found_edge = None
            for edge_label in node.children:
                if key.startswith(edge_label):
                    found_edge = edge_label
                    break

            if not found_edge:
                return False

            child = node.children[found_edge]
            remaining_key = key[len(found_edge) :]
            should_remove_child = _delete(child, remaining_key)

            if should_remove_child:
                del node.children[found_edge]

            # Post-delete merge logic
            # If child has only 1 child and is not end of word -> merge child into node?
            # No, we are at 'node'. We look at 'child'.
            # If 'child' was NOT removed, check if IT needs merging.
            # But here we are at 'node'.

            # Let's re-evaluate child after recursion
            if found_edge in node.children:
                child = node.children[found_edge]
                if not child.is_end_of_word and len(child.children) == 1:
                    # Merge child with its only grandchild
                    grandchild_edge, grandchild = list(child.children.items())[0]
                    new_edge = found_edge + grandchild_edge
                    node.children[new_edge] = grandchild
                    del node.children[found_edge]

            return len(node.children) == 0 and not node.is_end_of_word

        if not self.search(key):
            return False

        _delete(self.root, key)
        return True

    def autocomplete(
        self, prefix: str, limit: int | None = 10
    ) -> list[tuple[str, Any]]:
        # 1. Find the node corresponding to prefix
        # Careful: prefix might stop in the middle of an edge.
        node = self.root
        curr_prefix = ""
        remaining_prefix = prefix

        start_node = None

        # We need to traverse to find the subtree
        while True:
            if not remaining_prefix:
                start_node = node
                break

            found_edge = None
            for edge_label in node.children:
                if remaining_prefix.startswith(edge_label):
                    found_edge = edge_label
                    break
                elif edge_label.startswith(remaining_prefix):
                    # We are in the middle of an edge.
                    # The subtree is this child, but we must only consider words
                    # starting with that edge. Actually, if edge starts with
                    # remaining_prefix, then ALL descendants of this edge match.
                    start_node = node.children[edge_label]
                    # The full edge is part of the path found
                    curr_prefix += edge_label
                    remaining_prefix = ""  # Consumed
                    break

            if start_node:
                break

            if not found_edge:
                return []

            curr_prefix += found_edge
            node = node.children[found_edge]
            remaining_prefix = remaining_prefix[len(found_edge) :]

        if not start_node:
            return []

        results: list[tuple[str, Any]] = []
        stack: list[tuple[CompressedTrieNode, str]] = [(start_node, curr_prefix)]

        # If we broke because of "edge_label.startswith(remaining_prefix)",
        # `curr_prefix` includes the FULL edge label.
        # But `prefix` was shorter.
        # Example: insert("apple"), autocomplete("ap")
        # Root -> "apple" (node).
        # "apple" starts with "ap".
        # start_node = node ("apple" child).
        # curr_prefix should be "apple".
        # Stack starts with (node, "apple").
        # If node is end, we add ("apple", value).

        # Wait, my loop logic for `curr_prefix`:
        # `curr_prefix` tracks the path from root to `node`.
        # If we switch to `start_node` via `edge_label` (partial match),
        # `curr_prefix` + `edge_label`.

        # Let's re-verify the "partial match" case.
        # prefix="ap", edge="apple".
        # edge starts with prefix.
        # start_node = child.
        # curr_prefix (path to node) + edge_label = path to child.
        # The stack will explore from child.
        # Any word in child's subtree will have prefix "path to child".
        # Since "path to child" is "apple", it starts with "ap". Correct.

        while stack:
            curr, path = stack.pop()
            if curr.is_end_of_word:
                results.append((path, curr.value))

            for edge, child in curr.children.items():
                stack.append((child, path + edge))

        try:
            results.sort(key=lambda x: x[1] if x[1] is not None else 0, reverse=True)
        except TypeError:
            pass

        if limit is not None:
            return results[:limit]
        return results

    def _common_prefix_len(self, s1: str, s2: str) -> int:
        min_len = min(len(s1), len(s2))
        for i in range(min_len):
            if s1[i] != s2[i]:
                return i
        return min_len

    def to_dict(self) -> dict[str, Any]:
        return self.root.to_dict()

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> CompressedTrie:
        trie = cls()
        trie.root = CompressedTrieNode.from_dict(data)
        return trie
