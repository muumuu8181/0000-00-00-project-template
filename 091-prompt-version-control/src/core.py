import difflib
import hashlib
import time
from typing import Any, Dict, List, Optional

from .db import Database


class PromptVersionControl:
    def __init__(self, db_path: str = "prompt_version_control.db"):
        self.db = Database(db_path)

    def init(self) -> None:
        """Initialize the repository."""
        self.db.init_db()
        # Set default branch to main if not set
        if not self.db.fetchone("SELECT value FROM config WHERE key = 'HEAD'"):
            self.db.execute("INSERT INTO config (key, value) VALUES ('HEAD', 'main')")
            self.db.commit()

    def _get_head_branch(self) -> str:
        row = self.db.fetchone("SELECT value FROM config WHERE key = 'HEAD'")
        if not row:
            raise RuntimeError("Repository not initialized (HEAD missing)")
        return str(row["value"])

    def _get_branch_head(self, branch_name: str) -> Optional[str]:
        row = self.db.fetchone(
            "SELECT commit_hash FROM branches WHERE name = ?", (branch_name,)
        )
        return str(row["commit_hash"]) if row else None

    def commit(self, message: str, prompt_text: str, author: str = "user") -> str:
        """Create a new commit."""
        current_branch = self._get_head_branch()
        # Check if we are in detached HEAD state (not supported for commit)
        # Actually, if HEAD is not a branch name, it's detached.
        # Check if 'current_branch' exists in branches table.
        # If not, it might be the initial 'main' or a detached hash.

        # For 'main' (initial), branch ref doesn't exist yet but HEAD is 'main'.

        parent_hash = self._get_branch_head(current_branch)

        # If parent_hash is None, it could be the very first commit on 'main'.
        # OR it could be a new branch pointing to nothing.

        timestamp = time.time()
        # Create a unique hash
        content = f"{message}{prompt_text}{author}{timestamp}{parent_hash or ''}"
        commit_hash = hashlib.sha256(content.encode()).hexdigest()

        # Insert commit
        self.db.execute(
            """
            INSERT INTO commits
            (hash, message, author, timestamp, prompt_text, parent_hash)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (commit_hash, message, author, timestamp, prompt_text, parent_hash),
        )

        # Update branch pointer
        # If the branch doesn't exist (initial main), create it.
        # If it exists, update it.
        self.db.execute(
            "INSERT OR REPLACE INTO branches (name, commit_hash) VALUES (?, ?)",
            (current_branch, commit_hash),
        )

        self.db.commit()
        return commit_hash

    def get_log(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Get commit history starting from HEAD."""
        current_branch = self._get_head_branch()
        current_hash = self._get_branch_head(current_branch)

        # If we are in detached HEAD state (HEAD is a commit hash), start there.
        if not current_hash:
            # Check if current_branch is actually a commit hash
            row = self.db.fetchone(
                "SELECT hash FROM commits WHERE hash = ?", (current_branch,)
            )
            if row:
                current_hash = str(row["hash"])

        log: List[Dict[str, Any]] = []
        while current_hash and len(log) < limit:
            row = self.db.fetchone(
                "SELECT * FROM commits WHERE hash = ?", (current_hash,)
            )
            if not row:
                break
            log.append(dict(row))
            current_hash = row["parent_hash"]
        return log

    def create_branch(self, name: str, start_point: Optional[str] = None) -> None:
        """Create a new branch pointing to start_point (default: HEAD)."""
        if self.db.fetchone("SELECT name FROM branches WHERE name = ?", (name,)):
            raise ValueError(f"Branch '{name}' already exists")

        commit_hash: Optional[str] = None

        if start_point:
            # Resolve start_point (could be branch name or commit hash)
            # Try branch first
            row = self.db.fetchone(
                "SELECT commit_hash FROM branches WHERE name = ?", (start_point,)
            )
            if row:
                commit_hash = str(row["commit_hash"])
            else:
                # Try commit hash
                row = self.db.fetchone(
                    "SELECT hash FROM commits WHERE hash = ?", (start_point,)
                )
                if not row:
                    raise ValueError(f"Invalid start point '{start_point}'")
                commit_hash = str(row["hash"])
        else:
            # Use current HEAD
            current_branch = self._get_head_branch()
            commit_hash = self._get_branch_head(current_branch)
            if not commit_hash:
                # Maybe HEAD is a commit hash
                row = self.db.fetchone(
                    "SELECT hash FROM commits WHERE hash = ?", (current_branch,)
                )
                if row:
                    commit_hash = str(row["hash"])
                else:
                    raise ValueError("HEAD does not point to a valid commit")

        if commit_hash is None:
            raise ValueError("Could not resolve commit hash")

        self.db.execute(
            "INSERT INTO branches (name, commit_hash) VALUES (?, ?)",
            (name, commit_hash),
        )
        self.db.commit()

    def create_tag(self, name: str, ref: Optional[str] = None) -> None:
        """Create a new tag pointing to ref (default: HEAD)."""
        if self.db.fetchone("SELECT name FROM tags WHERE name = ?", (name,)):
            raise ValueError(f"Tag '{name}' already exists")

        commit_hash: Optional[str] = None

        if ref:
            # Resolve ref (could be branch name, tag name, or commit hash)
            # Try branch
            row = self.db.fetchone(
                "SELECT commit_hash FROM branches WHERE name = ?", (ref,)
            )
            if row:
                commit_hash = str(row["commit_hash"])
            else:
                # Try tag
                row = self.db.fetchone(
                    "SELECT commit_hash FROM tags WHERE name = ?", (ref,)
                )
                if row:
                    commit_hash = str(row["commit_hash"])
                else:
                    # Try commit hash
                    row = self.db.fetchone(
                        "SELECT hash FROM commits WHERE hash = ?", (ref,)
                    )
                    if not row:
                        raise ValueError(f"Invalid reference '{ref}'")
                    commit_hash = str(row["hash"])
        else:
            # Use current HEAD
            current_branch = self._get_head_branch()
            commit_hash = self._get_branch_head(current_branch)
            if not commit_hash:
                # Maybe HEAD is a commit hash
                row = self.db.fetchone(
                    "SELECT hash FROM commits WHERE hash = ?", (current_branch,)
                )
                if row:
                    commit_hash = str(row["hash"])
                else:
                    raise ValueError("HEAD does not point to a valid commit")

        if commit_hash is None:
            raise ValueError("Could not resolve commit hash")

        self.db.execute(
            "INSERT INTO tags (name, commit_hash) VALUES (?, ?)", (name, commit_hash)
        )
        self.db.commit()

    def checkout(self, ref: str) -> None:
        """Switch HEAD to branch, tag, or commit."""
        # Check if ref is a branch
        if self.db.fetchone("SELECT name FROM branches WHERE name = ?", (ref,)):
            self.db.execute("UPDATE config SET value = ? WHERE key = 'HEAD'", (ref,))
            self.db.commit()
            return

        # Check if ref is a tag
        row = self.db.fetchone("SELECT commit_hash FROM tags WHERE name = ?", (ref,))
        if row:
            # Detached HEAD state at tag's commit
            commit_hash = str(row["commit_hash"])
            self.db.execute(
                "UPDATE config SET value = ? WHERE key = 'HEAD'", (commit_hash,)
            )
            self.db.commit()
            return

        # Check if ref is a commit (Detached HEAD)
        if self.db.fetchone("SELECT hash FROM commits WHERE hash = ?", (ref,)):
            self.db.execute("UPDATE config SET value = ? WHERE key = 'HEAD'", (ref,))
            self.db.commit()
            return

        raise ValueError(f"Reference '{ref}' not found")

    def diff(self, ref1: str, ref2: str) -> str:
        """Return a unified diff between two versions."""

        def get_prompt(ref: str) -> str:
            # Try branch
            row = self.db.fetchone(
                "SELECT commit_hash FROM branches WHERE name = ?", (ref,)
            )
            if row:
                commit_hash = str(row["commit_hash"])
            else:
                commit_hash = ref

            row = self.db.fetchone(
                "SELECT prompt_text FROM commits WHERE hash = ?", (commit_hash,)
            )
            if not row:
                raise ValueError(f"Commit '{ref}' not found")
            return str(row["prompt_text"])

        text1 = get_prompt(ref1)
        text2 = get_prompt(ref2)

        diff = difflib.unified_diff(
            text1.splitlines(keepends=True),
            text2.splitlines(keepends=True),
            fromfile=ref1,
            tofile=ref2,
        )
        return "".join(diff)
