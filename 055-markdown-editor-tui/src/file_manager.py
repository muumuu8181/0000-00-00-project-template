from pathlib import Path

class FileManager:
    @staticmethod
    def load_file(path: str | Path) -> str:
        path_obj = Path(path)
        if not path_obj.exists():
            raise FileNotFoundError(f"File not found: {path}")
        try:
            return path_obj.read_text(encoding="utf-8")
        except Exception as e:
            raise IOError(f"Error reading file {path}: {e}") from e

    @staticmethod
    def save_file(path: str | Path, content: str) -> None:
        path_obj = Path(path)
        try:
            path_obj.write_text(content, encoding="utf-8")
        except Exception as e:
            raise IOError(f"Error writing to file {path}: {e}") from e
