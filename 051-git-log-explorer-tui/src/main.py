import os
from .tui import GitExplorerApp
from .git_service import GitService


def main():
    repo_path = os.environ.get("REPO_PATH", ".")
    service = GitService(repo_path)

    app = GitExplorerApp(service)
    app.run()


if __name__ == "__main__":
    main()
