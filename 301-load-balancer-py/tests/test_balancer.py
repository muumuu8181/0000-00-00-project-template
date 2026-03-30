from src.balancer import LoadBalancer
from src.config import LoadBalancerConfig, BackendConfig


def make_config(algo, backends):
    return LoadBalancerConfig(
        algorithm=algo,
        port=8080,
        health_check_interval=10,
        health_check_path="/health",
        backends=[BackendConfig(url=b) for b in backends],
    )


def test_balancer_initialization():
    config = make_config("round_robin", ["http://b1", "http://b2"])
    balancer = LoadBalancer(config)
    assert len(balancer.backends) == 2
    assert balancer.algorithm == "round_robin"


def test_round_robin():
    config = make_config("round_robin", ["http://b1", "http://b2", "http://b3"])
    balancer = LoadBalancer(config)

    # All healthy
    assert balancer.get_next_backend().url == "http://b1"
    assert balancer.get_next_backend().url == "http://b2"
    assert balancer.get_next_backend().url == "http://b3"
    assert balancer.get_next_backend().url == "http://b1"


def test_round_robin_with_unhealthy():
    config = make_config("round_robin", ["http://b1", "http://b2", "http://b3"])
    balancer = LoadBalancer(config)

    balancer.backends[1].is_healthy = False  # b2 unhealthy

    # b1, b3, b1, b3 (index keeps moving)
    # Wait, if index was 0 -> b1. Index becomes 1.
    # Next call, filtered list is [b1, b3]. Length 2.
    # Index 1 % 2 = 1 -> b3. Index becomes 2.
    # Next call. Index 2 % 2 = 0 -> b1. Index becomes 3.
    # So sequence is b1, b3, b1... Correct.

    b1 = balancer.get_next_backend()
    assert b1.url == "http://b1"

    b2 = balancer.get_next_backend()
    assert b2.url == "http://b3"

    b3 = balancer.get_next_backend()
    assert b3.url == "http://b1"


def test_least_connections():
    config = make_config("least_connections", ["http://b1", "http://b2"])
    balancer = LoadBalancer(config)

    balancer.backends[0].active_connections = 5
    balancer.backends[1].active_connections = 2

    assert balancer.get_next_backend().url == "http://b2"

    balancer.backends[1].active_connections = 10
    assert balancer.get_next_backend().url == "http://b1"


def test_least_connections_with_unhealthy():
    config = make_config("least_connections", ["http://b1", "http://b2"])
    balancer = LoadBalancer(config)

    balancer.backends[0].active_connections = 5
    balancer.backends[1].active_connections = 2
    balancer.backends[1].is_healthy = False

    assert balancer.get_next_backend().url == "http://b1"


def test_no_healthy_backends():
    config = make_config("round_robin", ["http://b1"])
    balancer = LoadBalancer(config)
    balancer.backends[0].is_healthy = False

    assert balancer.get_next_backend() is None
