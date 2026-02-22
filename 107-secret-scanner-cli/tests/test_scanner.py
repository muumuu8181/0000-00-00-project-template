"""
Integration tests for the scanner.
"""

import shutil
import tempfile
from collections.abc import Iterator
from pathlib import Path

import git
import pytest

from src.scanner import SecretScanner


@pytest.fixture
def temp_dir() -> Iterator[Path]:
    d = tempfile.mkdtemp()
    yield Path(d)
    shutil.rmtree(d)


def test_scan_file_basic(temp_dir: Path) -> None:
    f = temp_dir / "secret.py"
    f.write_text("aws_access_key_id = 'AKIAIOSFODNN7EXAMPLE'")

    scanner = SecretScanner()
    findings = list(scanner.scan_path(f))

    assert len(findings) == 1
    assert findings[0].secret_type == "AWS Access Key ID"
    assert "AKIAIOSFODNN7EXAMPLE" in findings[0].snippet


def test_scan_recursive(temp_dir: Path) -> None:
    (temp_dir / "subdir").mkdir()
    f1 = temp_dir / "subdir" / "secret.txt"
    f1.write_text("ghp_1234567890abcdef1234567890abcdefABCD")  # 36 chars

    # Generic key - ensure high entropy
    f2 = temp_dir / "config.yaml"
    # Using a truly random string
    random_str = "H9X2k5L8mQ4wE7rT1yU0iO3pA6sD9fG2hJ5vB8nN"
    f2.write_text(f"api_key: '{random_str}'")

    scanner = SecretScanner(entropy_threshold=4.0)
    findings = list(scanner.scan_path(temp_dir, recursive=True))

    # Depending on order, check presence
    types = {f.secret_type for f in findings}
    assert "GitHub Personal Access Token" in types
    assert "Generic API Key" in types


def test_scan_git_repo(temp_dir: Path) -> None:
    # Initialize git repo
    repo = git.Repo.init(temp_dir)
    # Configure user for commit
    repo.config_writer().set_value("user", "name", "Test User").release()
    repo.config_writer().set_value("user", "email", "test@example.com").release()

    # Create file
    f = temp_dir / "tracked_secret.txt"
    f.write_text("AKIAIOSFODNN7EXAMPLE")
    repo.index.add([str(f)])
    repo.index.commit("Add secret")

    # Create ignored file
    ignored = temp_dir / "ignored.txt"
    ignored.write_text("AKIAIOSFODNN7EXAMPLE")
    (temp_dir / ".gitignore").write_text("ignored.txt")

    scanner = SecretScanner()
    findings = list(scanner.scan_path(temp_dir))

    # Should only find the tracked one
    assert len(findings) == 1
    assert findings[0].file_path == str(f)


def test_scan_binary_file(temp_dir: Path) -> None:
    f = temp_dir / "binary.bin"
    f.write_bytes(b"\x00\x01\x02\x03\xff")

    scanner = SecretScanner()
    findings = list(scanner.scan_path(f))
    assert len(findings) == 0
