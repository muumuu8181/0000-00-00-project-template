from src.utils import hash_value, mask_email


def test_mask_email():
    assert mask_email("jules@example.com") == "j****@example.com"
    assert mask_email("a@b.com") == "*@b.com"
    assert mask_email("ab@c.com") == "a*@c.com"
    assert mask_email("abc@d.com") == "a**@d.com"
    assert mask_email("not-an-email") == "not-an-email"
    assert mask_email(123) == "123"
    assert mask_email(None) == "None"
    # Case with multiple @
    assert mask_email("a@b@c.com") == "a@b@c.com"


def test_hash_value():
    # sha256("test")
    assert (
        hash_value("test")
        == "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
    )
    # sha256("123")
    assert (
        hash_value(123)
        == "a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3"
    )
