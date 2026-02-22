import io
import secrets
import string
from typing import Dict, Optional

import bcrypt
import qrcode


def generate_random_slug(length: int = 8) -> str:
    """Generates a random URL-safe string."""
    alphabet = string.ascii_letters + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))


def generate_qr_code(data: str) -> io.BytesIO:
    """Generates a QR code image as bytes."""
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")

    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    return buf


def hash_password(password: str) -> str:
    """Hashes a password using bcrypt."""
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies a password against a hash."""
    return bcrypt.checkpw(
        plain_password.encode("utf-8"), hashed_password.encode("utf-8")
    )


def get_geo_data(ip_address: str) -> Dict[str, Optional[str]]:
    """
    Mockable GeoIP lookup.
    In a real app, use GeoIP2 or an external API.
    For this demo/testability, we return a stub or parse simple local IPs.
    """
    if ip_address in ("127.0.0.1", "::1"):
        return {"country": "Local", "city": "Localhost"}

    # Placeholder for real logic
    # e.g., reader = geoip2.database.Reader('GeoLite2-City.mmdb')
    # response = reader.city(ip_address)
    # return {"country": response.country.iso_code, "city": response.city.name}

    return {"country": "Unknown", "city": "Unknown"}
