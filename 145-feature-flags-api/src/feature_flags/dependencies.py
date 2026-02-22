from __future__ import annotations

from typing import Generator

from redis import Redis

from .config import settings


def get_redis() -> Generator[Redis, None, None]:  # type: ignore[type-arg]
    client = Redis.from_url(settings.REDIS_URL, decode_responses=True)
    try:
        yield client
    finally:
        client.close()
