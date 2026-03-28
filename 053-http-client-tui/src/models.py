from dataclasses import dataclass, field


@dataclass
class APIRequest:
    """Represents an HTTP request configuration."""

    method: str
    url: str
    headers: dict[str, str] = field(default_factory=dict)
    body: str | None = None
    params: dict[str, str] = field(default_factory=dict)


@dataclass
class APIResponse:
    """Represents an HTTP response."""

    status_code: int
    headers: dict[str, str]
    body: str
    elapsed_time: float
    url: str
    method: str
