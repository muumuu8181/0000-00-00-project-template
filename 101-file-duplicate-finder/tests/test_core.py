from pathlib import Path

from src.actions import delete_file, hardlink_file
from src.hasher import HashAlgorithm, compute_file_hash
from src.scanner import find_duplicates, scan_files


def test_hasher_sha256(tmp_path: Path) -> None:
    f = tmp_path / "test.txt"
    f.write_text("hello world", encoding="utf-8")

    # echo -n "hello world" | sha256sum
    # b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9
    expected = "b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9"
    assert compute_file_hash(f, HashAlgorithm.SHA256) == expected


def test_hasher_xxhash(tmp_path: Path) -> None:
    f = tmp_path / "test.txt"
    f.write_text("hello world", encoding="utf-8")

    # xxhash logic check. Just ensure it returns a string and is consistent.
    h1 = compute_file_hash(f, HashAlgorithm.XXHASH)
    h2 = compute_file_hash(f, HashAlgorithm.XXHASH)
    assert h1 == h2
    assert len(h1) > 0


def test_scanner_basic(tmp_path: Path) -> None:
    (tmp_path / "f1.txt").write_text("content A")
    (tmp_path / "f2.txt").write_text("content A")
    (tmp_path / "f3.txt").write_text("content B")

    size_groups = scan_files([tmp_path], min_size=1)
    duplicates = find_duplicates(size_groups)

    assert len(duplicates) == 1
    assert len(duplicates[0]) == 2
    assert set(p.name for p in duplicates[0]) == {"f1.txt", "f2.txt"}


def test_scanner_recursive(tmp_path: Path) -> None:
    d1 = tmp_path / "d1"
    d1.mkdir()
    (d1 / "f1.txt").write_text("content A")

    d2 = tmp_path / "d2"
    d2.mkdir()
    (d2 / "f2.txt").write_text("content A")

    size_groups = scan_files([tmp_path], recursive=True)
    duplicates = find_duplicates(size_groups)

    assert len(duplicates) == 1
    assert len(duplicates[0]) == 2


def test_scanner_filter_size(tmp_path: Path) -> None:
    (tmp_path / "tiny.txt").write_bytes(b"a")  # 1 byte
    (tmp_path / "large.txt").write_bytes(b"a" * 100)
    (tmp_path / "large_dup.txt").write_bytes(b"a" * 100)

    # Min size 10
    size_groups = scan_files([tmp_path], min_size=10)
    duplicates = find_duplicates(size_groups)

    # Should find large only
    assert len(duplicates) == 1
    assert "tiny.txt" not in [p.name for group in duplicates for p in group]


def test_actions_delete(tmp_path: Path) -> None:
    f = tmp_path / "delete_me.txt"
    f.write_text("bye")

    assert f.exists()
    assert delete_file(f, dry_run=False)
    assert not f.exists()


def test_actions_hardlink(tmp_path: Path) -> None:
    f1 = tmp_path / "f1.txt"
    f1.write_text("data")
    f2 = tmp_path / "f2.txt"
    f2.write_text("data")

    # Ensure they are different inodes initially
    s1 = f1.stat()
    s2 = f2.stat()
    assert s1.st_ino != s2.st_ino

    assert hardlink_file(f1, f2, dry_run=False)

    # Now f2 should be same inode as f1
    s1_new = f1.stat()
    s2_new = f2.stat()
    assert s1_new.st_ino == s2_new.st_ino
    assert f2.read_text() == "data"
