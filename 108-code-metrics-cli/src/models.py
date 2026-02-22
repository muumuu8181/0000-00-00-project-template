from dataclasses import dataclass, field
from typing import Optional, Dict, Any

@dataclass
class FileMetrics:
    """Metrics calculated for a single file."""
    filename: str
    language: str
    loc: int = 0
    cyclomatic_complexity: int = 0
    comment_ratio: float = 0.0
    function_length: float = 0.0
    coupling: int = 0
    error: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        """Convert metrics to a dictionary."""
        return {
            "filename": self.filename,
            "language": self.language,
            "loc": self.loc,
            "cyclomatic_complexity": self.cyclomatic_complexity,
            "comment_ratio": round(self.comment_ratio, 2),
            "function_length": round(self.function_length, 2),
            "coupling": self.coupling,
            "error": self.error,
        }
