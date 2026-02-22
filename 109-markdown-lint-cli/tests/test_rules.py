from pathlib import Path

from markdown_lint_cli.linter import MarkdownLinter


def test_heading_hierarchy_pass() -> None:
    source = """
# H1
## H2
### H3
# H1 again
"""
    linter = MarkdownLinter()
    errors = linter.lint_string(source, "test.md")
    # Filter for heading errors
    heading_errors = [e for e in errors if e.rule_id == "heading-hierarchy"]
    assert not heading_errors

def test_heading_hierarchy_fail() -> None:
    source = """
# H1
### H3 (skip)
"""
    linter = MarkdownLinter()
    errors = linter.lint_string(source, "test.md")
    heading_errors = [e for e in errors if e.rule_id == "heading-hierarchy"]
    assert len(heading_errors) == 1
    assert "h1 -> h3" in heading_errors[0].message

def test_alt_text_pass() -> None:
    source = "![Valid Alt](image.png)"
    linter = MarkdownLinter()
    errors = linter.lint_string(source, "test.md")
    alt_errors = [e for e in errors if e.rule_id == "alt-text"]
    assert not alt_errors

def test_alt_text_fail() -> None:
    source = "![](image.png)"
    linter = MarkdownLinter()
    errors = linter.lint_string(source, "test.md")
    alt_errors = [e for e in errors if e.rule_id == "alt-text"]
    assert len(alt_errors) == 1
    assert "Missing alt text" in alt_errors[0].message or "Image missing alt text" in alt_errors[0].message

def test_internal_link_pass(tmp_path: Path) -> None:
    (tmp_path / "target.md").touch()
    source = "[Link](target.md)"
    linter = MarkdownLinter()
    # We need to simulate file path for internal link check
    errors = linter.lint_string(source, str(tmp_path / "source.md"))
    link_errors = [e for e in errors if e.rule_id == "internal-link"]
    assert not link_errors

def test_internal_link_fail(tmp_path: Path) -> None:
    source = "[Link](missing.md)"
    linter = MarkdownLinter()
    errors = linter.lint_string(source, str(tmp_path / "source.md"))
    link_errors = [e for e in errors if e.rule_id == "internal-link"]
    assert len(link_errors) == 1
    assert "Broken internal link" in link_errors[0].message
