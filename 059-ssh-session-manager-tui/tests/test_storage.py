import os
import pytest
from cryptography.fernet import Fernet
from src.storage import ProfileStore, StorageError
from src.models import HostProfile

@pytest.fixture
def temp_key():
    return Fernet.generate_key().decode()

@pytest.fixture
def temp_file(tmp_path):
    return tmp_path / "profiles.enc"

def test_storage_init(temp_file, temp_key):
    store = ProfileStore(str(temp_file), temp_key)
    assert store.file_path == str(temp_file)

def test_save_and_load(temp_file, temp_key):
    store = ProfileStore(str(temp_file), temp_key)
    profile = HostProfile(name="Test Host", hostname="example.com", username="user")
    store.add_profile(profile)

    # Verify file exists
    assert os.path.exists(str(temp_file))

    # Reload store
    new_store = ProfileStore(str(temp_file), temp_key)
    loaded_profile = new_store.get_profile(profile.id)

    assert loaded_profile is not None
    assert loaded_profile.name == "Test Host"
    assert loaded_profile.hostname == "example.com"

def test_encryption(temp_file, temp_key):
    store = ProfileStore(str(temp_file), temp_key)
    profile = HostProfile(name="Secret Host", hostname="secret.com", username="spy")
    store.add_profile(profile)

    with open(str(temp_file), 'rb') as f:
        content = f.read()

    # Should not find plain text in content
    assert b"Secret Host" not in content
    assert b"secret.com" not in content

def test_invalid_key(temp_file, temp_key):
    store = ProfileStore(str(temp_file), temp_key)
    profile = HostProfile(name="Test", hostname="test", username="test")
    store.add_profile(profile)

    # Try to load with wrong key
    wrong_key = Fernet.generate_key().decode()

    with pytest.raises(StorageError):
        ProfileStore(str(temp_file), wrong_key)

def test_delete_profile(temp_file, temp_key):
    store = ProfileStore(str(temp_file), temp_key)
    profile = HostProfile(name="Delete Me", hostname="delete.com", username="delete")
    store.add_profile(profile)

    assert store.get_profile(profile.id) is not None

    store.delete_profile(profile.id)
    assert store.get_profile(profile.id) is None

    # Verify persistence
    new_store = ProfileStore(str(temp_file), temp_key)
    assert new_store.get_profile(profile.id) is None
