import tempfile
from pathlib import Path
from typing import Generator

import pytest
from cryptography.fernet import Fernet

from src.models import HostProfile
from src.security import CryptoManager
from src.storage import StorageManager


@pytest.fixture
def temp_key() -> bytes:
    return Fernet.generate_key()


@pytest.fixture
def crypto_manager(temp_key: bytes) -> CryptoManager:
    return CryptoManager(key=temp_key)


@pytest.fixture
def temp_file() -> Generator[Path, None, None]:
    with tempfile.NamedTemporaryFile(delete=False) as f:
        path = Path(f.name)
    yield path
    if path.exists():
        path.unlink()


@pytest.fixture
def storage_manager(crypto_manager: CryptoManager, temp_file: Path) -> StorageManager:
    return StorageManager(crypto_manager, temp_file)


@pytest.fixture
def sample_profile() -> HostProfile:
    return HostProfile(
        hostname="example.com",
        username="user",
        port=2222,
        password="password123",
        description="Test Host",
    )
