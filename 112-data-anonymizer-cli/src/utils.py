import hashlib
from typing import Any


def mask_email(email: Any) -> str:
    """Masks an email address (e.g., j***@example.com)."""
    if not isinstance(email, str) or "@" not in email:
        return str(email)

    parts = email.split("@")
    if len(parts) != 2:
        return email

    local, domain = parts
    if len(local) <= 1:
        masked_local = "*" * len(local)
    else:
        masked_local = local[0] + "*" * (len(local) - 1)

    return f"{masked_local}@{domain}"


def hash_value(value: Any) -> str:
    """Returns the SHA256 hash of the value."""
    s = str(value)
    return hashlib.sha256(s.encode()).hexdigest()
