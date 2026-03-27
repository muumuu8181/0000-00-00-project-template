from typing import Dict, Generic, Hashable, Iterator, Optional, TypeVar

T = TypeVar("T", bound=Hashable)

class Graph(Generic[T]):
    """
    A generic graph implementation supporting directed/undirected and weighted edges.
    """

    def __init__(self, directed: bool = True):
        self._directed = directed
        self._adj: Dict[T, Dict[T, float]] = {}

    @property
    def is_directed(self) -> bool:
        return self._directed

    def add_node(self, node: T) -> None:
        """Adds a node to the graph."""
        if node not in self._adj:
            self._adj[node] = {}

    def add_edge(self, u: T, v: T, weight: float = 1.0) -> None:
        """Adds an edge from u to v with the given weight."""
        self.add_node(u)
        self.add_node(v)

        self._adj[u][v] = weight
        if not self._directed:
            self._adj[v][u] = weight

    def get_neighbors(self, node: T) -> Iterator[T]:
        """Returns an iterator over the neighbors of the given node."""
        if node in self._adj:
            return iter(self._adj[node])
        return iter([])

    def get_weight(self, u: T, v: T) -> Optional[float]:
        """Returns the weight of the edge from u to v, or None if it doesn't exist."""
        if u in self._adj and v in self._adj[u]:
            return self._adj[u][v]
        return None

    def get_nodes(self) -> Iterator[T]:
        """Returns an iterator over all nodes in the graph."""
        return iter(self._adj)

    def __len__(self) -> int:
        return len(self._adj)

    def __contains__(self, node: T) -> bool:
        return node in self._adj
