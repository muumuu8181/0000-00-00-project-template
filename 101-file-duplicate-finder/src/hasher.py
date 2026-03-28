import hashlib
from enum import Enum
from pathlib import Path
from typing import Protocol

import xxhash


# Define a Protocol for hashers
class HasherProtocol(Protocol):
    def update(self, data: bytes) -> None: ...
    def hexdigest(self) -> str: ...


class HashAlgorithm(str, Enum):
    SHA256 = "sha256"
    XXHASH = "xxhash"


DEFAULT_CHUNK_SIZE = 64 * 1024  # 64KB


def get_hasher(algorithm: HashAlgorithm) -> HasherProtocol:
    """Returns a hasher instance based on the algorithm."""
    if algorithm == HashAlgorithm.SHA256:
        return hashlib.sha256()
    elif algorithm == HashAlgorithm.XXHASH:
        return xxhash.xxh64()
    else:
        raise ValueError(f"Unsupported algorithm: {algorithm}")


def compute_file_hash(
    filepath: Path,
    algorithm: HashAlgorithm = HashAlgorithm.SHA256,
    chunk_size: int = DEFAULT_CHUNK_SIZE,
) -> str:
    """
    Computes the hash of a file using the specified algorithm.
    Reads the file in chunks to be memory efficient.

    Args:
        filepath: Path to the file.
        algorithm: HashAlgorithm to use (SHA256 or XXHASH).
        chunk_size: Size of chunks to read (default 64KB).

    Returns:
        Hexadecimal digest string of the hash.
    """
    try:
        hasher = get_hasher(algorithm)

        with open(filepath, "rb") as f:
            while chunk := f.read(chunk_size):
                hasher.update(chunk)

        return hasher.hexdigest()
    except Exception as e:
        # Re-raise with context
        raise RuntimeError(f"Failed to hash {filepath}: {e}") from e
