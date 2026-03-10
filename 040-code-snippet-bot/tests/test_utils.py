from src.utils import detect_language, normalize_language


def test_detect_language() -> None:
    # Pygments might return different aliases depending on version,
    # but python is usually python
    code = "import os\ndef foo():\n    print('hello')"
    lang = detect_language(code)
    assert lang in ("python", "python3")

    lang = detect_language("#include <stdio.h>\nint main() { return 0; }")
    assert lang in ["c", "cpp", "c++"]


def test_normalize_language() -> None:
    assert normalize_language("Python") == "python"
    assert normalize_language("py") == "python"
    assert normalize_language("unknown_lang_xyz") is None
