from dataclasses import dataclass
from typing import Generic, TypeVar, Optional, List, Union
import git
from datetime import datetime, timezone

T = TypeVar("T")


@dataclass
class Result(Generic[T]):
    success: bool
    data: Optional[T] = None
    error: Optional[str] = None

    @classmethod
    def ok(cls, data: T) -> "Result[T]":
        return cls(success=True, data=data)

    @classmethod
    def fail(cls, error: str) -> "Result[T]":
        return cls(success=False, error=error)


@dataclass
class CommitData:
    hexsha: str
    author: str
    date: str
    message: str
    summary: str


class GitService:
    def __init__(self, repo_path: str = "."):
        self.repo: Optional[git.Repo] = None
        try:
            self.repo = git.Repo(repo_path, search_parent_directories=True)
        except git.exc.InvalidGitRepositoryError:
            self.repo = None

    def _ensure_repo(self) -> Result[None]:
        if not self.repo:
            return Result.fail("Not a git repository")
        return Result.ok(None)

    def _decode_msg(self, msg: Union[str, bytes]) -> str:
        if isinstance(msg, bytes):
            return msg.decode("utf-8", errors="replace")
        return msg

    def get_commits(self, limit: int = 100) -> Result[List[CommitData]]:
        res = self._ensure_repo()
        if not res.success:
            return Result.fail(res.error or "Unknown error")

        if self.repo is None:
            return Result.fail("Repo is None")

        try:
            commits = []
            # Check if there are any commits
            try:
                # This will raise if HEAD is invalid (empty repo)
                _ = self.repo.head.commit
            except ValueError:
                return Result.ok([])

            for commit in self.repo.iter_commits(max_count=limit):
                author_name = (
                    str(commit.author.name) if commit.author.name else "Unknown"
                )
                message = self._decode_msg(commit.message).strip()
                summary = self._decode_msg(commit.summary)

                commits.append(
                    CommitData(
                        hexsha=commit.hexsha,
                        author=author_name,
                        date=datetime.fromtimestamp(
                            commit.committed_date, tz=timezone.utc
                        ).strftime("%Y-%m-%d %H:%M:%S"),
                        message=message,
                        summary=summary,
                    )
                )
            return Result.ok(commits)
        except Exception as e:
            return Result.fail(str(e))

    def get_commit_details(self, hexsha: str) -> Result[str]:
        res = self._ensure_repo()
        if not res.success:
            return Result.fail(res.error or "Unknown error")

        if self.repo is None:
            return Result.fail("Repo is None")

        try:
            commit = self.repo.commit(hexsha)
            # Show stats and diff
            author_name = str(commit.author.name) if commit.author.name else "Unknown"

            details = f"Commit: {commit.hexsha}\n"
            details += f"Author: {author_name} <{commit.author.email}>\n"
            details += f"Date:   {datetime.fromtimestamp(commit.committed_date, tz=timezone.utc).strftime('%Y-%m-%d %H:%M:%S')}\n\n"
            details += f"{self._decode_msg(commit.message)}\n\n"
            details += "Changes:\n"

            # Get diff with parent (if exists)
            if commit.parents:
                diffs = commit.parents[0].diff(commit, create_patch=True)
            else:
                # Initial commit, diff against empty tree
                diffs = commit.diff(git.NULL_TREE, create_patch=True)

            for diff in diffs:
                details += f"\n--- {diff.a_path}\n+++ {diff.b_path}\n"
                if diff.diff:
                    details += self._decode_msg(diff.diff)

            return Result.ok(details)
        except Exception as e:
            return Result.fail(str(e))

    def get_branches(self) -> Result[List[str]]:
        res = self._ensure_repo()
        if not res.success:
            return Result.fail(res.error or "Unknown error")

        if self.repo is None:
            return Result.fail("Repo is None")

        try:
            branches = [head.name for head in self.repo.heads]
            return Result.ok(branches)
        except Exception as e:
            return Result.fail(str(e))

    def checkout_branch(self, branch_name: str) -> Result[None]:
        res = self._ensure_repo()
        if not res.success:
            return Result.fail(res.error or "Unknown error")

        if self.repo is None:
            return Result.fail("Repo is None")

        try:
            self.repo.git.checkout(branch_name)
            return Result.ok(None)
        except git.exc.GitCommandError as e:
            return Result.fail(f"Failed to checkout: {e}")
        except Exception as e:
            return Result.fail(str(e))

    def cherry_pick(self, hexsha: str) -> Result[None]:
        res = self._ensure_repo()
        if not res.success:
            return Result.fail(res.error or "Unknown error")

        if self.repo is None:
            return Result.fail("Repo is None")

        try:
            self.repo.git.cherry_pick(hexsha)
            return Result.ok(None)
        except git.exc.GitCommandError as e:
            return Result.fail(f"Cherry-pick failed: {e}")
        except Exception as e:
            return Result.fail(str(e))

    def search_commits(self, query: str, limit: int = 100) -> Result[List[CommitData]]:
        res = self._ensure_repo()
        if not res.success:
            return Result.fail(res.error or "Unknown error")

        if self.repo is None:
            return Result.fail("Repo is None")

        try:
            commits = []
            try:
                _ = self.repo.head.commit
            except ValueError:
                return Result.ok([])

            count = 0
            for commit in self.repo.iter_commits():
                msg = self._decode_msg(commit.message)
                if query.lower() in msg.lower() or query.lower() in commit.hexsha:
                    author_name = (
                        str(commit.author.name) if commit.author.name else "Unknown"
                    )
                    summary = self._decode_msg(commit.summary)

                    commits.append(
                        CommitData(
                            hexsha=commit.hexsha,
                            author=author_name,
                            date=datetime.fromtimestamp(
                                commit.committed_date, tz=timezone.utc
                            ).strftime("%Y-%m-%d %H:%M:%S"),
                            message=msg.strip(),
                            summary=summary,
                        )
                    )
                    count += 1
                if count >= limit:
                    break

            return Result.ok(commits)
        except Exception as e:
            return Result.fail(str(e))
