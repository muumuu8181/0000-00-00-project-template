from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class ProjectBase(BaseModel):
    name: str
    budget_limit: float = Field(default=0.0, ge=0.0)

class ProjectCreate(ProjectBase):
    pass

class ProjectResponse(ProjectBase):
    id: int
    current_spend: float

    model_config = ConfigDict(from_attributes=True)

class RequestLogBase(BaseModel):
    model: str
    input_tokens: int
    output_tokens: int
    cost: float
    timestamp: datetime

class RequestLogResponse(RequestLogBase):
    id: int
    project_id: int

    model_config = ConfigDict(from_attributes=True)
