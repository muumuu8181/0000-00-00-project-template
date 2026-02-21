from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column
from pydantic import BaseModel, ConfigDict
from typing import Optional
from .database import Base


# SQLAlchemy Model
class DBItem(Base):
    __tablename__ = "items"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, index=True)
    quantity: Mapped[int] = mapped_column(default=0)
    threshold: Mapped[int] = mapped_column(default=1)
    nfc_tag_id: Mapped[Optional[str]] = mapped_column(
        String, unique=True, index=True, nullable=True
    )


# Pydantic Models
class ItemBase(BaseModel):
    name: str
    quantity: int = 0
    threshold: int = 1
    nfc_tag_id: Optional[str] = None


class ItemCreate(ItemBase):
    pass


class ItemUpdate(BaseModel):
    name: Optional[str] = None
    quantity: Optional[int] = None
    threshold: Optional[int] = None
    nfc_tag_id: Optional[str] = None


class ItemResponse(ItemBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


class ScanRequest(BaseModel):
    nfc_tag_id: str
    action: str = "increment"  # or "decrement"
