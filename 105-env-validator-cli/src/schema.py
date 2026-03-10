from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, RootModel


class EnvVarSchema(BaseModel):
    """Schema for a single environment variable."""
    type: str = Field(
        ...,
        pattern="^(string|int|bool|float)$",
        description="Type of the variable (string, int, bool, float)",
    )
    required: bool = Field(True, description="Whether the variable is required")
    default: Optional[Any] = Field(None, description="Default value if not provided")
    allowed_values: Optional[List[Any]] = Field(
        None, description="List of allowed values"
    )
    regex: Optional[str] = Field(
        None, description="Regex pattern for validation (strings only)"
    )
    description: Optional[str] = Field(None, description="Description of the variable")

class SchemaDefinition(RootModel[Dict[str, EnvVarSchema]]):
    """Root model for the schema definition file."""
    pass
