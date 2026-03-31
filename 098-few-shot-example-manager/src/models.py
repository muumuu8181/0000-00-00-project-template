from typing import List, Optional
from datetime import datetime, timezone
from pydantic import BaseModel, Field, ConfigDict


class Example(BaseModel):
    id: Optional[int] = None
    input_text: str
    output_text: str
    tags: List[str] = Field(default_factory=list)
    score: float = 0.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    embedding: Optional[List[float]] = None

    model_config = ConfigDict(from_attributes=True)
