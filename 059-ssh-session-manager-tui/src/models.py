import uuid
from dataclasses import dataclass, field, asdict
from typing import Optional, Dict, Any

@dataclass
class HostProfile:
    name: str
    hostname: str
    username: str
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    port: int = 22
    password: Optional[str] = None
    key_path: Optional[str] = None
    jump_host_id: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'HostProfile':
        return cls(**data)
