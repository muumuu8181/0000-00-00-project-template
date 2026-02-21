import sys
import argparse
import os
from dotenv import load_dotenv

# Handle imports whether run as module or script
try:
    from .core.git_service import GitService
    from .core.diff_engine import DiffEngine
    from .tui.app import DiffNavigatorApp
except ImportError:
    # Fallback for direct execution if PYTHONPATH is set correctly
    from src.core.git_service import GitService
    from src.core.diff_engine import DiffEngine
    from src.tui.app import DiffNavigatorApp


def main() -> None:
    # Load environment variables from .env file
    load_dotenv()

    parser = argparse.ArgumentParser(description="Code Diff Navigator TUI")

    # Priority: CLI Arg > Env Var > Current Dir
    default_path = os.getenv("REPO_PATH", ".")

    parser.add_argument(
        "path",
        nargs="?",
        default=default_path,
        help="Path to repository or file (default: $REPO_PATH or .)",
    )

    args = parser.parse_args()
    target_path = os.path.abspath(args.path)

    if not os.path.exists(target_path):
        print(f"Error: Path '{target_path}' does not exist.")
        sys.exit(1)

    # Initialize services
    # Determine repo root?
    # GitService handles finding repo root from a subdirectory.
    git_service = GitService(target_path)
    diff_engine = DiffEngine()

    app = DiffNavigatorApp(target_path, git_service, diff_engine)
    app.run()


if __name__ == "__main__":
    main()
