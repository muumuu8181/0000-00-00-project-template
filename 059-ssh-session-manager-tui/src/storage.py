import json
from pathlib import Path
from typing import List

from src.models import HostProfile
from src.security import CryptoManager, CryptoError

PROFILES_FILE = Path("profiles.enc")


class StorageError(Exception):
    pass


class StorageManager:
    """Manages storage of HostProfiles in an encrypted file."""

    def __init__(self, crypto_manager: CryptoManager, file_path: Path = PROFILES_FILE):
        self.crypto = crypto_manager
        self.file_path = file_path

    def _ensure_file_exists(self) -> None:
        if not self.file_path.exists():
            self.save_profiles([])

    def save_profiles(self, profiles: List[HostProfile]) -> None:
        """Encrypts and saves the list of profiles to disk."""
        try:
            data = [p.to_dict() for p in profiles]
            json_str = json.dumps(data)
            encrypted_data = self.crypto.encrypt(json_str)
            with open(self.file_path, "wb") as f:
                f.write(encrypted_data)
        except Exception as e:
            raise StorageError(f"Failed to save profiles: {e}")

    def load_profiles(self) -> List[HostProfile]:
        """Loads and decrypts profiles from disk."""
        if not self.file_path.exists():
            return []

        try:
            with open(self.file_path, "rb") as f:
                encrypted_data = f.read()

            if not encrypted_data:
                return []

            json_str = self.crypto.decrypt(encrypted_data)
            data = json.loads(json_str)

            return [HostProfile.from_dict(item) for item in data]
        except CryptoError as e:
            raise StorageError(f"Decryption failed. Check your key. Details: {e}")
        except json.JSONDecodeError as e:
            raise StorageError(f"Corrupted profile data: {e}")
        except Exception as e:
            raise StorageError(f"Failed to load profiles: {e}")

    def add_profile(self, profile: HostProfile) -> None:
        profiles = self.load_profiles()
        profiles.append(profile)
        self.save_profiles(profiles)

    def remove_profile(self, profile_id: str) -> None:
        profiles = self.load_profiles()
        profiles = [p for p in profiles if p.id != profile_id]
        self.save_profiles(profiles)

    def update_profile(self, updated_profile: HostProfile) -> None:
        profiles = self.load_profiles()
        for i, p in enumerate(profiles):
            if p.id == updated_profile.id:
                profiles[i] = updated_profile
                break
        self.save_profiles(profiles)
