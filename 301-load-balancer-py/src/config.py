import yaml
from dataclasses import dataclass
from typing import List, Literal, Any


@dataclass
class BackendConfig:
    """Configuration for a single backend server."""

    url: str


@dataclass
class LoadBalancerConfig:
    """Configuration for the load balancer."""

    algorithm: Literal["round_robin", "least_connections"]
    port: int
    health_check_interval: float
    health_check_path: str
    backends: List[BackendConfig]


def load_config(path: str) -> LoadBalancerConfig:
    """
    Load configuration from a YAML file.

    Args:
        path: Path to the YAML configuration file.

    Returns:
        LoadBalancerConfig object populated from the file.

    Raises:
        FileNotFoundError: If the file does not exist.
        yaml.YAMLError: If the YAML is invalid.
    """
    with open(path, "r") as f:
        data: dict[str, Any] = yaml.safe_load(f)

    # Validate algorithm
    algo = data.get("algorithm", "round_robin")
    if algo not in ["round_robin", "least_connections"]:
        raise ValueError(
            f"Invalid algorithm: {algo}. Must be 'round_robin' or 'least_connections'."
        )

    return LoadBalancerConfig(
        algorithm=algo,
        port=int(data.get("port", 8080)),
        health_check_interval=float(data.get("health_check_interval", 10.0)),
        health_check_path=str(data.get("health_check_path", "/health")),
        backends=[BackendConfig(url=b["url"]) for b in data.get("backends", [])],
    )
