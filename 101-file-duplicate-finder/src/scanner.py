import concurrent.futures
import os
from collections import defaultdict
from pathlib import Path
from typing import Callable, Dict, List, Optional

from src.hasher import HashAlgorithm, compute_file_hash

DuplicateGroup = List[Path]
ProgressCallback = Callable[[int], None]


def scan_files(
    paths: List[Path],
    min_size: int = 1,
    recursive: bool = True,
) -> Dict[int, List[Path]]:
    """
    Scans directories and groups files by size.

    Args:
        paths: List of directories to scan.
        min_size: Minimum file size in bytes.
        recursive: Whether to scan recursively.

    Returns:
        Dictionary mapping file size (bytes) to list of file paths.
    """
    size_groups: Dict[int, List[Path]] = defaultdict(list)

    for path in paths:
        path = Path(path).resolve()
        if not path.exists():
            continue

        if path.is_file():
            try:
                size = path.stat().st_size
                if size >= min_size:
                    size_groups[size].append(path)
            except OSError:
                continue
        elif path.is_dir():
            if recursive:
                for root, _, files in os.walk(path):
                    for file in files:
                        file_path = Path(root) / file
                        try:
                            if file_path.is_symlink():
                                continue
                            size = file_path.stat().st_size
                            if size >= min_size:
                                size_groups[size].append(file_path)
                        except OSError:
                            continue
            else:
                for item in path.iterdir():
                    if item.is_file():
                        try:
                            if item.is_symlink():
                                continue
                            size = item.stat().st_size
                            if size >= min_size:
                                size_groups[size].append(item)
                        except OSError:
                            continue

    # Filter out unique sizes immediately
    return {size: files for size, files in size_groups.items() if len(files) > 1}


def find_duplicates(
    size_groups: Dict[int, List[Path]],
    hash_algo: HashAlgorithm = HashAlgorithm.SHA256,
    on_progress: Optional[ProgressCallback] = None,
) -> List[DuplicateGroup]:
    """
    Identifies duplicate files within size groups using hashing.

    Args:
        size_groups: Dictionary of size -> list of files (from scan_files).
        hash_algo: Hashing algorithm to use.
        on_progress: Callback function called when a file is hashed.

    Returns:
        List of lists, where each inner list contains paths to duplicate files.
    """
    duplicates: List[DuplicateGroup] = []

    # Flatten the list of files to hash
    files_to_hash: List[Path] = []
    for files in size_groups.values():
        files_to_hash.extend(files)

    if not files_to_hash:
        return []

    # Hash files in parallel
    file_hashes: Dict[Path, str] = {}

    # We use ThreadPoolExecutor because hashlib releases the GIL
    with concurrent.futures.ThreadPoolExecutor() as executor:
        future_to_path = {
            executor.submit(compute_file_hash, path, hash_algo): path
            for path in files_to_hash
        }

        for future in concurrent.futures.as_completed(future_to_path):
            path = future_to_path[future]
            try:
                file_hash = future.result()
                file_hashes[path] = file_hash
            except Exception:
                # If hashing fails (e.g. permission denied during read),
                # we skip the file effectively treating it as unique/error
                pass
            finally:
                if on_progress:
                    on_progress(1)

    # Group by hash within each size group
    # This prevents hash collisions between files of different sizes
    # (extremely rare but possible) and optimizes the comparison.

    for _size, files in size_groups.items():
        hash_groups: Dict[str, List[Path]] = defaultdict(list)
        for path in files:
            if path in file_hashes:
                hash_groups[file_hashes[path]].append(path)

        for group in hash_groups.values():
            if len(group) > 1:
                duplicates.append(group)

    return duplicates
