import os
from pathlib import Path


def delete_file(path: Path, dry_run: bool = False) -> bool:
    """
    Deletes a file.

    Args:
        path: Path to the file to delete.
        dry_run: If True, simulate deletion.

    Returns:
        True if successful (or simulated), False otherwise.
    """
    try:
        if dry_run:
            print(f"[Dry Run] Would delete: {path}")
            return True

        path.unlink()
        return True
    except OSError as e:
        print(f"Error deleting {path}: {e}")
        return False


def hardlink_file(source: Path, target: Path, dry_run: bool = False) -> bool:
    """
    Replaces target with a hardlink to source.
    Safely handles the replacement by using a temporary link.

    Args:
        source: The file to keep (source of the link).
        target: The file to replace (will become a link to source).
        dry_run: If True, simulate linking.

    Returns:
        True if successful (or simulated), False otherwise.
    """
    if source.resolve() == target.resolve():
        # Already same file (or hardlinked to same inode)
        return True

    try:
        if dry_run:
            print(f"[Dry Run] Would replace {target} with hardlink to {source}")
            return True

        # Create a temporary link to source
        # We use a temporary name in the same directory to ensure atomic rename
        temp_link = target.with_name(target.name + ".tmp_link")

        # Remove temp link if it exists from previous failed run
        if temp_link.exists():
            temp_link.unlink()

        os.link(source, temp_link)

        # Rename temp link to target (atomic replacement on POSIX)
        # os.replace handles atomic replacement better across platforms
        temp_link.replace(target)

        return True
    except OSError as e:
        print(f"Error hardlinking {source} to {target}: {e}")
        # Clean up temp link if it was created but rename failed
        try:
            temp_link = Path(target.parent) / (target.name + ".tmp_link")
            if temp_link.exists():
                temp_link.unlink()
        except OSError:
            pass
        return False
