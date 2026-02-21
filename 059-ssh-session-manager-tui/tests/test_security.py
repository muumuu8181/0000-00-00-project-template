import pytest
from cryptography.fernet import Fernet
from src.security import CryptoManager, CryptoError


def test_encryption_decryption(crypto_manager: CryptoManager) -> None:
    original = "Secret Message"
    encrypted = crypto_manager.encrypt(original)
    assert encrypted != original.encode()
    decrypted = crypto_manager.decrypt(encrypted)
    assert decrypted == original


def test_decrypt_with_wrong_key() -> None:
    key1 = Fernet.generate_key()
    key2 = Fernet.generate_key()

    cm1 = CryptoManager(key=key1)
    cm2 = CryptoManager(key=key2)

    secret = "Top Secret"
    encrypted = cm1.encrypt(secret)

    with pytest.raises(CryptoError):
        cm2.decrypt(encrypted)


def test_empty_string(crypto_manager: CryptoManager) -> None:
    original = ""
    encrypted = crypto_manager.encrypt(original)
    decrypted = crypto_manager.decrypt(encrypted)
    assert decrypted == original


def test_env_var_key(monkeypatch: pytest.MonkeyPatch) -> None:
    key = Fernet.generate_key().decode()
    monkeypatch.setenv("SSH_MANAGER_ENCRYPTION_KEY", key)

    # Reload logic (since we construct CryptoManager manually usually)
    # But here we test __init__ without explicit key
    cm = CryptoManager()
    assert isinstance(cm.fernet, Fernet)

    # Test fallback error
    monkeypatch.delenv("SSH_MANAGER_ENCRYPTION_KEY", raising=False)
    with pytest.raises(CryptoError):
        CryptoManager()
