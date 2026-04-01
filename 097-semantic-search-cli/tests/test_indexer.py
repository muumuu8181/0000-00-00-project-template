from pathlib import Path

from semantic_search_cli.indexer import is_text_file, read_file_content, walk_directory


def test_is_text_file() -> None:
    assert is_text_file(Path("file.txt")) is True
    assert is_text_file(Path("file.py")) is True
    assert is_text_file(Path("file.pdf")) is False
    assert is_text_file(Path("file.exe")) is False
    assert is_text_file(Path("file.unknown")) is True  # Defaults to True


def test_read_file_content(temp_dir: Path) -> None:
    # Test reading normal text file
    file_path = temp_dir / "test.txt"
    file_path.write_text("Hello World", encoding="utf-8")
    content = read_file_content(file_path)
    assert content == "Hello World"

    # Test reading file with latin-1 (e.g. invalid utf-8 byte sequence)
    # Using latin-1 encoding to simulate non-utf8 content that is still text
    file_path_latin = temp_dir / "latin.txt"
    file_path_latin.write_text("Café", encoding="latin-1")
    content = read_file_content(file_path_latin)
    assert content == "Café"

    # Test reading non-existent file? Path.read_text raises FileNotFoundError
    # But read_file_content wraps in try/except and returns None
    missing_file = temp_dir / "missing.txt"
    assert read_file_content(missing_file) is None


def test_walk_directory(temp_dir: Path) -> None:
    # Create directory structure
    (temp_dir / "subdir").mkdir()
    (temp_dir / "file1.txt").write_text("content1")
    (temp_dir / "subdir/file2.py").write_text("content2")
    (temp_dir / ".hidden").mkdir()
    (temp_dir / ".hidden/file3.txt").write_text("content3")
    (temp_dir / "file.pdf").write_bytes(b"%PDF")

    files = list(walk_directory(temp_dir))
    files_str = {str(f.relative_to(temp_dir)) for f in files}

    assert "file1.txt" in files_str
    assert "subdir/file2.py" in files_str
    assert ".hidden/file3.txt" not in files_str  # Should skip hidden dirs/files
    assert "file.pdf" not in files_str  # Should skip binary/ignored extensions
