from dataclasses import dataclass
from enum import Enum, auto
from typing import Generic, TypeVar, Optional

T = TypeVar("T")


class EditType(Enum):
    """Type of edit operation."""

    KEEP = auto()
    INSERT = auto()
    DELETE = auto()


@dataclass(frozen=True)
class EditOp(Generic[T]):
    """
    Represents a single edit operation.

    Attributes:
        op_type: The type of operation (KEEP, INSERT, DELETE).
        content: The content of the element involved.
        orig_index: The index in the original sequence (None if INSERT).
        new_index: The index in the new sequence (None if DELETE).
    """

    op_type: EditType
    content: T
    orig_index: Optional[int]
    new_index: Optional[int]
