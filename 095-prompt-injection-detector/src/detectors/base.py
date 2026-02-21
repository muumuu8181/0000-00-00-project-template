from abc import ABC, abstractmethod
from typing import Tuple, Dict, Any


class BaseDetector(ABC):
    @abstractmethod
    def detect(self, text: str) -> Tuple[float, Dict[str, Any]]:
        """Returns a score and details dictionary."""
        pass
