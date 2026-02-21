import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent.parent

# Default to a "chroma_db" folder in the project root if not specified
DEFAULT_DB_PATH = BASE_DIR / "chroma_db"

CHROMA_DB_PATH = os.getenv("CHROMA_DB_PATH", str(DEFAULT_DB_PATH))
MODEL_NAME = os.getenv("MODEL_NAME", "all-MiniLM-L6-v2")
