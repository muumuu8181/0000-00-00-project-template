import hashlib
import os
import datetime
import difflib
from typing import List, Optional, Dict, Set
from .db import Database
from .models import Commit


class Repository:
    def __init__(self, path: str = "."):
        self.root_path = os.path.abspath(path)
        self.pvc_dir = os.path.join(self.root_path, ".pvc")
        self.db_path = os.path.join(self.pvc_dir, "pvc.db")
        self.db = Database(self.db_path)

    def init(self) -> None:
        if os.path.exists(self.pvc_dir):
            raise FileExistsError("Repository already initialized.")
        os.makedirs(self.pvc_dir)
        self.db.init_db()
        self.set_config("current_branch", "main")

    def _hash_content(self, content: str) -> str:
        return hashlib.sha256(content.encode("utf-8")).hexdigest()

    def add(self, file_path: str) -> None:
        full_path = os.path.abspath(file_path)
        if not full_path.startswith(self.root_path):
            raise ValueError("File must be inside repository.")

        rel_path = os.path.relpath(full_path, self.root_path)

        if not os.path.exists(full_path):
            raise FileNotFoundError(f"File {file_path} not found.")

        with open(full_path, "r", encoding="utf-8") as f:
            content = f.read()

        blob_hash = self._hash_content(content)

        with self.db.get_connection() as conn:
            conn.execute(
                "INSERT OR IGNORE INTO blobs (hash, content) VALUES (?, ?)",
                (blob_hash, content),
            )
            conn.execute(
                "INSERT OR REPLACE INTO staging (path, blob_hash) VALUES (?, ?)",
                (rel_path, blob_hash),
            )

    def commit(self, message: str, author: str = "user") -> str:
        with self.db.get_connection() as conn:
            staged = conn.execute("SELECT path, blob_hash FROM staging").fetchall()

            current_branch = self.get_config("current_branch")
            if current_branch is None:
                raise ValueError("Current branch is not set.")

            head_commit_hash = self.get_ref(current_branch)

            # Gather parent files
            parent_files: Dict[str, str] = {}
            if head_commit_hash:
                rows = conn.execute(
                    "SELECT path, blob_hash FROM commit_files WHERE commit_hash = ?",
                    (head_commit_hash,),
                ).fetchall()
                for row in rows:
                    parent_files[row["path"]] = row["blob_hash"]

            # Apply staging
            changes_made = False
            for row in staged:
                if parent_files.get(row["path"]) != row["blob_hash"]:
                    changes_made = True
                parent_files[row["path"]] = row["blob_hash"]

            # If no changes and not first commit, maybe abort?
            if not changes_made and head_commit_hash and not staged:
                raise ValueError("Nothing to commit (working directory clean)")

            timestamp = datetime.datetime.now().isoformat()

            # Make hash deterministic based on content + meta
            sorted_files = sorted(parent_files.items())
            files_str = ",".join([f"{k}:{v}" for k, v in sorted_files])
            commit_data = (
                f"{head_commit_hash or ''}{message}{author}{timestamp}{files_str}"
            )
            commit_hash = self._hash_content(commit_data)

            conn.execute(
                "INSERT INTO commits (hash, parent_hash, message, author, created_at) VALUES (?, ?, ?, ?, ?)",
                (commit_hash, head_commit_hash, message, author, timestamp),
            )

            for path, blob_hash in parent_files.items():
                conn.execute(
                    "INSERT INTO commit_files (commit_hash, path, blob_hash) VALUES (?, ?, ?)",
                    (commit_hash, path, blob_hash),
                )

            conn.execute(
                "INSERT OR REPLACE INTO refs (name, commit_hash, type) VALUES (?, ?, 'branch')",
                (current_branch, commit_hash),
            )
            conn.execute("DELETE FROM staging")

            return commit_hash

    def log(self) -> List[Commit]:
        current_branch = self.get_config("current_branch")
        if not current_branch:
            return []

        head_commit = self.get_ref(current_branch)
        if not head_commit:
            return []

        history = []
        current_hash: Optional[str] = head_commit
        visited = set()

        while current_hash:
            if current_hash in visited:
                break
            visited.add(current_hash)

            with self.db.get_connection() as conn:
                row = conn.execute(
                    "SELECT * FROM commits WHERE hash = ?", (current_hash,)
                ).fetchone()
                if not row:
                    break
                history.append(
                    Commit(
                        hash=row["hash"],
                        parent_hash=row["parent_hash"],
                        message=row["message"],
                        author=row["author"],
                        created_at=row["created_at"],
                    )
                )
                current_hash = row["parent_hash"]
        return history

    def create_branch(self, name: str) -> None:
        current_branch = self.get_config("current_branch")
        if not current_branch:
            raise ValueError("Current branch not set")

        head_commit = self.get_ref(current_branch)
        if not head_commit:
            raise ValueError("Cannot branch from empty history.")

        with self.db.get_connection() as conn:
            exists = conn.execute(
                "SELECT 1 FROM refs WHERE name = ? AND type = 'branch'", (name,)
            ).fetchone()
            if exists:
                raise ValueError(f"Branch {name} already exists.")
            conn.execute(
                "INSERT INTO refs (name, commit_hash, type) VALUES (?, ?, 'branch')",
                (name, head_commit),
            )

    def checkout(self, name: str) -> None:
        with self.db.get_connection() as conn:
            ref = conn.execute(
                "SELECT commit_hash FROM refs WHERE name = ? AND type = 'branch'",
                (name,),
            ).fetchone()
            if not ref:
                raise ValueError(f"Branch {name} not found.")

            target_commit_hash = ref["commit_hash"]
            current_branch = self.get_config("current_branch")
            current_commit_hash = (
                self.get_ref(current_branch) if current_branch else None
            )

            # Identify files to delete (present in current, not in target)
            if current_commit_hash:
                current_files = conn.execute(
                    "SELECT path FROM commit_files WHERE commit_hash = ?",
                    (current_commit_hash,),
                ).fetchall()
                target_files = set(
                    row["path"]
                    for row in conn.execute(
                        "SELECT path FROM commit_files WHERE commit_hash = ?",
                        (target_commit_hash,),
                    ).fetchall()
                )

                for row in current_files:
                    path = row["path"]
                    if path not in target_files:
                        full_path = os.path.join(self.root_path, path)
                        if os.path.exists(full_path):
                            os.remove(full_path)

            # Write files from target commit
            files = conn.execute(
                "SELECT path, blob_hash FROM commit_files WHERE commit_hash = ?",
                (target_commit_hash,),
            ).fetchall()
            for file_row in files:
                blob = conn.execute(
                    "SELECT content FROM blobs WHERE hash = ?", (file_row["blob_hash"],)
                ).fetchone()
                full_path = os.path.join(self.root_path, file_row["path"])
                os.makedirs(os.path.dirname(full_path), exist_ok=True)
                with open(full_path, "w", encoding="utf-8") as f:
                    f.write(blob["content"])

            self.set_config("current_branch", name)
            conn.execute("DELETE FROM staging")

    def diff(self, ref1: str = "HEAD", ref2: Optional[str] = None) -> str:
        # Resolve ref1
        hash1 = self._resolve_ref(ref1)
        if not hash1 and ref1 == "HEAD":
            return ""

        if not hash1:
            raise ValueError(f"Reference {ref1} not found.")

        files1 = self._get_files_for_commit(hash1)

        if ref2:
            hash2 = self._resolve_ref(ref2)
            if not hash2:
                raise ValueError(f"Reference {ref2} not found.")
            files2 = self._get_files_for_commit(hash2)
        else:
            files2 = self._get_working_files(set(files1.keys()))

        diff_output = []
        all_paths = sorted(set(files1.keys()) | set(files2.keys()))

        for path in all_paths:
            content1 = files1.get(path, "")
            content2 = files2.get(path, "")

            if content1 != content2:
                diff_output.append(f"Diff for {path}:")
                diff = difflib.unified_diff(
                    content1.splitlines(),
                    content2.splitlines(),
                    fromfile=f"a/{path}",
                    tofile=f"b/{path}",
                    lineterm="",
                )
                diff_output.extend(diff)

        return "\n".join(diff_output)

    def _resolve_ref(self, ref: str) -> Optional[str]:
        if ref == "HEAD":
            branch = self.get_config("current_branch")
            return self.get_ref(branch) if branch else None
        # Check if it's a branch/tag
        res = self.get_ref(ref)
        if res:
            return res
        # Check if it's a commit hash (prefix match?)
        with self.db.get_connection() as conn:
            row = conn.execute(
                "SELECT hash FROM commits WHERE hash LIKE ?", (ref + "%",)
            ).fetchone()
            if row:
                return str(row["hash"])
        return None

    def _get_files_for_commit(self, commit_hash: str) -> Dict[str, str]:
        files = {}
        with self.db.get_connection() as conn:
            rows = conn.execute(
                """
                SELECT cf.path, b.content
                FROM commit_files cf
                JOIN blobs b ON cf.blob_hash = b.hash
                WHERE cf.commit_hash = ?
            """,
                (commit_hash,),
            ).fetchall()
            for row in rows:
                files[row["path"]] = row["content"]
        return files

    def _get_working_files(self, tracked_paths: Set[str]) -> Dict[str, str]:
        files = {}
        for path in tracked_paths:
            full_path = os.path.join(self.root_path, path)
            if os.path.exists(full_path):
                with open(full_path, "r", encoding="utf-8") as f:
                    files[path] = f.read()
        return files

    def set_config(self, key: str, value: str) -> None:
        with self.db.get_connection() as conn:
            conn.execute(
                "INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)", (key, value)
            )

    def get_config(self, key: str) -> Optional[str]:
        with self.db.get_connection() as conn:
            try:
                row = conn.execute(
                    "SELECT value FROM config WHERE key = ?", (key,)
                ).fetchone()
                return str(row["value"]) if row else None
            except Exception:
                return None

    def get_ref(self, name: str) -> Optional[str]:
        with self.db.get_connection() as conn:
            try:
                row = conn.execute(
                    "SELECT commit_hash FROM refs WHERE name = ?", (name,)
                ).fetchone()
                return str(row["commit_hash"]) if row else None
            except Exception:
                return None
