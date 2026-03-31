import pytest
from src.markdown_utils import parse_frontmatter, to_html
from src.file_manager import FileManager

# --- Markdown Utils Tests ---

def test_parse_frontmatter_valid():
    text = "---\ntitle: Test\n---\n# Body"
    fm, body = parse_frontmatter(text)
    assert fm.strip() == "title: Test"
    assert body.strip() == "# Body"

def test_parse_frontmatter_none():
    text = "# Just Body"
    fm, body = parse_frontmatter(text)
    assert fm == ""
    assert body == "# Just Body"

def test_parse_frontmatter_empty():
    text = ""
    fm, body = parse_frontmatter(text)
    assert fm == ""
    assert body == ""

def test_to_html_valid():
    html = to_html("# Header")
    assert "<h1>Header</h1>" in html
    assert html.strip().startswith("<h1>")

# --- FileManager Tests ---

def test_save_load_file(tmp_path):
    p = tmp_path / "test.txt"
    content = "Hello World"

    # Save
    FileManager.save_file(p, content)
    assert p.read_text(encoding="utf-8") == content

    # Load
    loaded = FileManager.load_file(p)
    assert loaded == content

def test_load_nonexistent_file():
    with pytest.raises(FileNotFoundError):
        FileManager.load_file("nonexistent_file_12345.txt")

def test_save_read_only_error(tmp_path):
    # Depending on OS, making a file read-only might differ.
    # We can simulate an error by passing an invalid path (e.g. directory as file)
    p = tmp_path / "subdir"
    p.mkdir()

    with pytest.raises(IOError):
        FileManager.save_file(p, "content")
