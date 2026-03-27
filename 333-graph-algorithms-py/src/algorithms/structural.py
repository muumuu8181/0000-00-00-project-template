from typing import Dict, List, Optional, Set, Tuple, TypeVar, Hashable

from ..graph import Graph

T = TypeVar("T", bound=Hashable)

def topological_sort(graph: Graph[T]) -> List[T]:
    """
    Performs topological sort on a directed acyclic graph using Kahn's algorithm.
    Raises ValueError if a cycle is detected or graph is undirected.
    """
    if not graph.is_directed:
        raise ValueError("Topological sort requires a directed graph.")

    # Kahn's algorithm
    in_degree: Dict[T, int] = {node: 0 for node in graph.get_nodes()}
    for u in graph.get_nodes():
        for v in graph.get_neighbors(u):
            in_degree[v] += 1

    queue = [node for node, degree in in_degree.items() if degree == 0]
    result = []

    while queue:
        u = queue.pop(0)
        result.append(u)

        for v in graph.get_neighbors(u):
            in_degree[v] -= 1
            if in_degree[v] == 0:
                queue.append(v)

    if len(result) != len(graph):
        raise ValueError("Graph contains a cycle, topological sort not possible.")

    return result

def detect_cycle(graph: Graph[T]) -> bool:
    """
    Detects if there is a cycle in the graph.
    Supports both directed and undirected graphs.
    """
    if graph.is_directed:
        # Use DFS with recursion stack tracking
        visited: Set[T] = set()
        recursion_stack: Set[T] = set()

        def dfs(node: T) -> bool:
            visited.add(node)
            recursion_stack.add(node)

            for neighbor in graph.get_neighbors(node):
                if neighbor not in visited:
                    if dfs(neighbor):
                        return True
                elif neighbor in recursion_stack:
                    return True

            recursion_stack.remove(node)
            return False

        for node in graph.get_nodes():
            if node not in visited:
                if dfs(node):
                    return True
        return False
    else:
        # Undirected: DFS, check if visited neighbor is not parent
        visited = set()

        for start_node in graph.get_nodes():
            if start_node in visited:
                continue

            # Stack stores (node, parent)
            stack: List[Tuple[T, Optional[T]]] = [(start_node, None)]

            while stack:
                current, parent = stack.pop()

                if current in visited:
                    continue

                visited.add(current)

                for neighbor in graph.get_neighbors(current):
                    if neighbor == parent:
                        continue
                    if neighbor in visited:
                        return True
                    stack.append((neighbor, current))
        return False

def scc_tarjan(graph: Graph[T]) -> List[List[T]]:
    """
    Finds strongly connected components using Tarjan's algorithm.
    Returns a list of components (each component is a list of nodes).
    Only for directed graphs.
    """
    if not graph.is_directed:
        raise ValueError("SCC algorithm requires a directed graph.")

    index_counter = 0
    indices: Dict[T, int] = {}
    low_link: Dict[T, int] = {}
    on_stack: Set[T] = set()
    stack: List[T] = []

    result: List[List[T]] = []

    def connect(node: T) -> None:
        nonlocal index_counter
        indices[node] = index_counter
        low_link[node] = index_counter
        index_counter += 1
        stack.append(node)
        on_stack.add(node)

        for neighbor in graph.get_neighbors(node):
            if neighbor not in indices:
                connect(neighbor)
                low_link[node] = min(low_link[node], low_link[neighbor])
            elif neighbor in on_stack:
                low_link[node] = min(low_link[node], indices[neighbor])

        if low_link[node] == indices[node]:
            component = []
            while True:
                w = stack.pop()
                on_stack.remove(w)
                component.append(w)
                if w == node:
                    break
            result.append(component)

    # Use a fixed list of nodes to iterate safely even if connect modifies something (it shouldn't modify node set)
    nodes = list(graph.get_nodes())
    for node in nodes:
        if node not in indices:
            connect(node)

    return result
