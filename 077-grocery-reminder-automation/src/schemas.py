from pydantic import BaseModel, Field, ConfigDict
from typing import Optional


class ItemBase(BaseModel):
    name: str = Field(min_length=1)
    quantity: float = Field(default=0.0, ge=0.0)
    min_threshold: float = Field(default=1.0, ge=0.0)
    nfc_tag_id: Optional[str] = None


class ItemCreate(ItemBase):
    pass


class ItemUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1)
    quantity: Optional[float] = Field(None, ge=0.0)
    min_threshold: Optional[float] = Field(None, ge=0.0)
    nfc_tag_id: Optional[str] = None


class Item(ItemBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


class ScanRequest(BaseModel):
    nfc_tag_id: str = Field(min_length=1)
    action: str = Field(..., pattern="^(increment|decrement)$")
