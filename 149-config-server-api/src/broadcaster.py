import asyncio
from typing import AsyncGenerator, Dict, List, Tuple


class ConfigBroadcaster:
    def __init__(self) -> None:
        # Map key (service, env) to list of queues
        self.connections: Dict[Tuple[str, str], List[asyncio.Queue[str]]] = {}

    async def connect(
        self, service: str, environment: str
    ) -> AsyncGenerator[str, None]:
        queue: asyncio.Queue[str] = asyncio.Queue()
        key = (service, environment)

        if key not in self.connections:
            self.connections[key] = []
        self.connections[key].append(queue)

        try:
            while True:
                message = await queue.get()
                yield message
        except asyncio.CancelledError:
            if key in self.connections:
                self.connections[key].remove(queue)
                if not self.connections[key]:
                    del self.connections[key]
            raise

    async def broadcast(self, service: str, environment: str, message: str) -> None:
        key = (service, environment)
        if key in self.connections:
            for queue in self.connections[key]:
                await queue.put(message)


broadcaster = ConfigBroadcaster()
