from abc import ABC, abstractmethod
from pathlib import Path
from src.models import FileMetrics

class LanguageAnalyzer(ABC):
    """Abstract base class for language analyzers."""

    @abstractmethod
    def analyze(self, file_path: Path) -> FileMetrics:
        """
        Analyze the given file and return calculated metrics.

        Args:
            file_path: Path to the source file.

        Returns:
            FileMetrics: Calculated metrics.
        """
        pass
