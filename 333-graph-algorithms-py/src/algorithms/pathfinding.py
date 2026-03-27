import heapq
import itertools
from typing import Callable, Dict, List, Optional, TypeVar, Hashable

from ..graph import Graph

T = TypeVar("T", bound=Hashable)

def dijkstra(graph: Graph[T], start_node: T, end_node: Optional[T] = None) -> Dict[T, float]:
    """
    Computes shortest path distances from start_node using Dijkstra's algorithm.
    Returns a dictionary of distances {node: distance}.
    """
    if start_node not in graph:
        return {}

    distances: Dict[T, float] = {start_node: 0.0}
    # Priority queue stores (distance, counter, node) to handle non-comparable nodes
    counter = itertools.count()
    pq = [(0.0, next(counter), start_node)]

    while pq:
        current_dist, _, current_node = heapq.heappop(pq)

        if current_dist > distances.get(current_node, float('inf')):
            continue

        if end_node and current_node == end_node:
            break

        for neighbor in graph.get_neighbors(current_node):
            weight = graph.get_weight(current_node, neighbor)
            if weight is None:
                continue

            if weight < 0:
                raise ValueError("Dijkstra's algorithm does not support negative weights.")

            new_dist = current_dist + weight
            if new_dist < distances.get(neighbor, float('inf')):
                distances[neighbor] = new_dist
                heapq.heappush(pq, (new_dist, next(counter), neighbor))

    return distances


def a_star(
    graph: Graph[T],
    start_node: T,
    end_node: T,
    heuristic: Callable[[T, T], float]
) -> Optional[List[T]]:
    """
    Finds the shortest path from start_node to end_node using A* algorithm.
    Returns the path as a list of nodes, or None if no path exists.
    """
    if start_node not in graph or end_node not in graph:
        return None

    g_score: Dict[T, float] = {start_node: 0.0}
    f_score: Dict[T, float] = {start_node: heuristic(start_node, end_node)}

    counter = itertools.count()
    pq = [(f_score[start_node], next(counter), start_node)]

    came_from: Dict[T, T] = {}

    while pq:
        _, _, current = heapq.heappop(pq)

        if current == end_node:
            path = [current]
            while current in came_from:
                current = came_from[current]
                path.append(current)
            return path[::-1]

        for neighbor in graph.get_neighbors(current):
            weight = graph.get_weight(current, neighbor)
            if weight is None:
                continue

            tentative_g_score = g_score.get(current, float('inf')) + weight
            if tentative_g_score < g_score.get(neighbor, float('inf')):
                came_from[neighbor] = current
                g_score[neighbor] = tentative_g_score
                f = tentative_g_score + heuristic(neighbor, end_node)
                f_score[neighbor] = f
                heapq.heappush(pq, (f, next(counter), neighbor))

    return None
