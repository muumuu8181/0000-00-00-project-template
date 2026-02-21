import json
import os
from typing import List, Optional, Dict
from cryptography.fernet import Fernet
from .models import HostProfile

class StorageError(Exception):
    pass

class ProfileStore:
    def __init__(self, file_path: str, encryption_key: str):
        self.file_path = file_path
        self.fernet = Fernet(encryption_key.encode() if isinstance(encryption_key, str) else encryption_key)
        self._profiles: Dict[str, HostProfile] = {}
        self._load()

    def _load(self) -> None:
        if not os.path.exists(self.file_path):
            return

        try:
            with open(self.file_path, 'rb') as f:
                encrypted_data = f.read()
                if not encrypted_data:
                    return
                decrypted_data = self.fernet.decrypt(encrypted_data)
                data = json.loads(decrypted_data)
                for p_data in data:
                    profile = HostProfile.from_dict(p_data)
                    self._profiles[profile.id] = profile
        except Exception as e:
            raise StorageError(f"Failed to load profiles: {e}")

    def save(self) -> None:
        try:
            data = [p.to_dict() for p in self._profiles.values()]
            json_data = json.dumps(data).encode()
            encrypted_data = self.fernet.encrypt(json_data)
            with open(self.file_path, 'wb') as f:
                f.write(encrypted_data)
        except Exception as e:
            raise StorageError(f"Failed to save profiles: {e}")

    def add_profile(self, profile: HostProfile) -> None:
        self._profiles[profile.id] = profile
        self.save()

    def get_profile(self, profile_id: str) -> Optional[HostProfile]:
        return self._profiles.get(profile_id)

    def list_profiles(self) -> List[HostProfile]:
        return list(self._profiles.values())

    def delete_profile(self, profile_id: str) -> None:
        if profile_id in self._profiles:
            del self._profiles[profile_id]
            self.save()
