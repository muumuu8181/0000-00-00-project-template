from typing import Any, List, Optional

from pydantic import BaseModel, ConfigDict, Field


class TargetingRuleBase(BaseModel):
    attribute: str
    operator: str
    value: Any


class TargetingRuleCreate(TargetingRuleBase):
    pass


class TargetingRuleRead(TargetingRuleBase):
    id: int
    flag_id: int

    model_config = ConfigDict(from_attributes=True)


class UserOverrideBase(BaseModel):
    user_id: str
    value: bool


class UserOverrideCreate(UserOverrideBase):
    pass


class UserOverrideRead(UserOverrideBase):
    id: int
    flag_id: int

    model_config = ConfigDict(from_attributes=True)


class FeatureFlagBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_enabled: bool = False
    rollout_percentage: int = Field(default=100, ge=0, le=100)


class FeatureFlagCreate(FeatureFlagBase):
    targeting_rules: List[TargetingRuleCreate] = []
    user_overrides: List[UserOverrideCreate] = []


class FeatureFlagRead(FeatureFlagBase):
    id: int
    targeting_rules: List[TargetingRuleRead] = []
    user_overrides: List[UserOverrideRead] = []

    model_config = ConfigDict(from_attributes=True)


class EvaluationRequest(BaseModel):
    user_id: str
    attributes: dict[str, Any] = {}


class EvaluationResponse(BaseModel):
    flag_name: str
    is_enabled: bool
    reason: str
