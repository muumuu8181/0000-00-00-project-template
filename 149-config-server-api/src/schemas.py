import json
from datetime import datetime
from typing import Any

import yaml
from pydantic import BaseModel, ConfigDict, Field, field_validator


class ConfigBase(BaseModel):
    config_data: str = Field(
        ..., description="Configuration data in YAML or JSON format"
    )

    @field_validator("config_data")
    def validate_format(cls, v: str) -> str:
        try:
            # Try JSON first
            json.loads(v)
            return v
        except json.JSONDecodeError:
            pass

        try:
            # Try YAML
            yaml.safe_load(v)
            return v
        except yaml.YAMLError:
            raise ValueError("config_data must be valid JSON or YAML")


class ConfigCreate(ConfigBase):
    pass


class ConfigResponse(ConfigBase):
    service: str
    environment: str
    version: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

    @field_validator("service", mode="before")
    def get_service_name(cls, v: Any) -> str:
        if hasattr(v, "name"):
            return str(v.name)
        return str(v)

    @field_validator("environment", mode="before")
    def get_env_name(cls, v: Any) -> str:
        if hasattr(v, "name"):
            return str(v.name)
        return str(v)


class HistoryResponse(BaseModel):
    service: str
    environment: str
    history: list[ConfigResponse]
