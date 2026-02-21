from dataclasses import dataclass
from typing import Optional


@dataclass
class Blob:
    hash: str
    content: str


@dataclass
class Commit:
    hash: str
    parent_hash: Optional[str]
    message: str
    author: str
    created_at: str  # ISO format


@dataclass
class CommitFile:
    commit_hash: str
    path: str
    blob_hash: str


@dataclass
class Ref:
    name: str
    commit_hash: str
    type: str  # 'branch' or 'tag'
