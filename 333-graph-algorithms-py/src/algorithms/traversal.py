from collections import deque
from typing import Generator, Set, TypeVar, Hashable

from ..graph import Graph

T = TypeVar("T", bound=Hashable)

def bfs(graph: Graph[T], start_node: T) -> Generator[T, None, None]:
    """
    Performs a Breadth-First Search traversal starting from start_node.
    Yields nodes in BFS order.
    """
    if start_node not in graph:
        return

    visited: Set[T] = {start_node}
    queue = deque([start_node])

    while queue:
        current = queue.popleft()
        yield current

        for neighbor in graph.get_neighbors(current):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)

def dfs(graph: Graph[T], start_node: T) -> Generator[T, None, None]:
    """
    Performs a Depth-First Search traversal starting from start_node.
    Yields nodes in DFS order.
    """
    if start_node not in graph:
        return

    visited: Set[T] = set()
    stack = [start_node]

    while stack:
        current = stack.pop()

        if current not in visited:
            visited.add(current)
            yield current

            # To preserve order for deterministic behavior with ordered dicts
            # we collect and reverse.
            neighbors = list(graph.get_neighbors(current))
            for neighbor in reversed(neighbors):
                if neighbor not in visited:
                    stack.append(neighbor)
