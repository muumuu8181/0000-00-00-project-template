import uuid
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class HostProfile:
    """Represents a stored SSH host profile."""

    hostname: str
    username: str
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    port: int = 22
    password: Optional[str] = None
    key_path: Optional[str] = None
    description: Optional[str] = None
    jump_host_id: Optional[str] = None  # ID of another HostProfile

    def to_dict(self) -> dict[str, Optional[str | int]]:
        return {
            "id": self.id,
            "hostname": self.hostname,
            "port": self.port,
            "username": self.username,
            "password": self.password,
            "key_path": self.key_path,
            "description": self.description,
            "jump_host_id": self.jump_host_id,
        }

    @classmethod
    def from_dict(cls, data: dict[str, object]) -> "HostProfile":
        # Safe casting with defaults
        return cls(
            id=str(data.get("id", str(uuid.uuid4()))),
            hostname=str(data.get("hostname", "")),
            port=int(data.get("port", 22)),  # type: ignore
            username=str(data.get("username", "")),
            password=str(data.get("password")) if data.get("password") else None,
            key_path=str(data.get("key_path")) if data.get("key_path") else None,
            description=str(data.get("description"))
            if data.get("description")
            else None,
            jump_host_id=str(data.get("jump_host_id"))
            if data.get("jump_host_id")
            else None,
        )
