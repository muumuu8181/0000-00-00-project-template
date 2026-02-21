from pathlib import Path

import pytest
from src.models import HostProfile
from src.storage import StorageManager, StorageError


def test_save_and_load_profiles(storage_manager: StorageManager) -> None:
    p1 = HostProfile(hostname="h1", username="u1", port=22)
    p2 = HostProfile(hostname="h2", username="u2", port=2222, password="pw")
    p3 = HostProfile(hostname="h3", username="u3", jump_host_id="some-uuid")

    profiles = [p1, p2, p3]
    storage_manager.save_profiles(profiles)

    loaded = storage_manager.load_profiles()
    assert len(loaded) == 3
    assert loaded[0].hostname == "h1"
    assert loaded[1].password == "pw"
    assert loaded[2].jump_host_id == "some-uuid"


def test_add_remove_profile(storage_manager: StorageManager) -> None:
    p1 = HostProfile(hostname="h1", username="u1")
    storage_manager.add_profile(p1)

    loaded = storage_manager.load_profiles()
    assert len(loaded) == 1

    storage_manager.remove_profile(p1.id)
    loaded = storage_manager.load_profiles()
    assert len(loaded) == 0


def test_update_profile(storage_manager: StorageManager) -> None:
    p1 = HostProfile(hostname="h1", username="u1")
    storage_manager.add_profile(p1)

    p1.hostname = "h1_updated"
    storage_manager.update_profile(p1)

    loaded = storage_manager.load_profiles()
    assert loaded[0].hostname == "h1_updated"


def test_load_non_existent_file(
    storage_manager: StorageManager, temp_file: Path
) -> None:
    # Ensure file doesn't exist
    if temp_file.exists():
        temp_file.unlink()

    loaded = storage_manager.load_profiles()
    assert loaded == []


def test_load_corrupted_file(storage_manager: StorageManager, temp_file: Path) -> None:
    # Write garbage to file
    with open(temp_file, "w") as f:
        f.write("GARBAGE DATA")

    with pytest.raises(StorageError):
        storage_manager.load_profiles()


def test_load_bad_json_decryption(
    storage_manager: StorageManager, temp_file: Path, crypto_manager
) -> None:
    # Encrypt valid JSON but malformed structure?
    # Or valid encrypted data but invalid JSON inside?

    bad_json = "{bad json"
    encrypted = crypto_manager.encrypt(bad_json)
    with open(temp_file, "wb") as f:
        f.write(encrypted)

    with pytest.raises(StorageError) as excinfo:
        storage_manager.load_profiles()
    assert "Corrupted profile data" in str(excinfo.value)
