import base64
import os
from typing import Optional

from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()


class CryptoError(Exception):
    """Base exception for cryptographic errors."""

    pass


class CryptoManager:
    """Handles encryption and decryption of data using Fernet (symmetric encryption)."""

    def __init__(self, key: Optional[bytes] = None):
        """
        Initialize with a specific key.
        If key is None, it attempts to load from SSH_MANAGER_ENCRYPTION_KEY env var.
        If that is also missing, it raises an error.
        """
        if key:
            self.fernet = Fernet(key)
        else:
            env_key = os.getenv("SSH_MANAGER_ENCRYPTION_KEY")
            if not env_key:
                # Fallback: Generate a key if none exists?
                # For this assignment, we want to ensure data is accessible.
                # If we generate a random key every time, data is lost.
                # We will require the key to be set or return a specific error
                # so the UI can prompt for it or generate one.
                raise CryptoError("Encryption key not found in environment variables.")

            # Ensure the key is bytes
            if isinstance(env_key, str):
                try:
                    self.fernet = Fernet(env_key.encode())
                except Exception as e:
                    raise CryptoError(f"Invalid encryption key format: {e}")
            else:
                self.fernet = Fernet(env_key)

    @staticmethod
    def generate_key() -> bytes:
        """Generates a new valid Fernet key."""
        return Fernet.generate_key()

    def encrypt(self, data: str) -> bytes:
        """Encrypts a string into bytes."""
        return self.fernet.encrypt(data.encode())

    def decrypt(self, token: bytes) -> str:
        """Decrypts bytes back into a string."""
        try:
            return self.fernet.decrypt(token).decode()
        except Exception as e:
            raise CryptoError(f"Decryption failed: {e}")

    @staticmethod
    def derive_key_from_password(password: str, salt: bytes) -> bytes:
        """
        Derives a URL-safe base64-encoded 32-byte key from a password.
        Useful if we want to support password-based unlocking in the future.
        """
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=salt,
            iterations=480000,
        )
        key = base64.urlsafe_b64encode(kdf.derive(password.encode()))
        return key
