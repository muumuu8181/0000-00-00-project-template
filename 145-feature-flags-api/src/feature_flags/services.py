from __future__ import annotations

import hashlib
from typing import Any, Optional

from redis import Redis
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .models import FeatureFlag, TargetingRule, UserOverride
from .schemas import (
    EvaluationRequest,
    EvaluationResponse,
    FeatureFlagCreate,
    FeatureFlagRead,
    TargetingRuleRead,
)


class FeatureFlagService:
    def __init__(self, db: Session, redis: Redis):  # type: ignore[type-arg]
        self.db = db
        self.redis = redis

    def get_flag(self, flag_name: str) -> Optional[FeatureFlagRead]:
        cache_key = f"flag:{flag_name}"
        cached = self.redis.get(cache_key)
        if cached:
            try:
                return FeatureFlagRead.model_validate_json(cached)
            except Exception:
                pass  # Fallback to DB if cache is corrupted

        stmt = (
            select(FeatureFlag)
            .where(FeatureFlag.name == flag_name)
            .options(
                selectinload(FeatureFlag.targeting_rules),
                selectinload(FeatureFlag.user_overrides),
            )
        )
        flag = self.db.execute(stmt).scalar_one_or_none()

        if flag:
            schema = FeatureFlagRead.model_validate(flag)
            try:
                self.redis.setex(cache_key, 300, schema.model_dump_json())
            except Exception:
                pass
            return schema
        return None

    def create_flag(self, flag_data: FeatureFlagCreate) -> FeatureFlagRead:
        db_flag = FeatureFlag(
            name=flag_data.name,
            description=flag_data.description,
            is_enabled=flag_data.is_enabled,
            rollout_percentage=flag_data.rollout_percentage,
        )
        self.db.add(db_flag)
        self.db.flush()

        for rule in flag_data.targeting_rules:
            db_rule = TargetingRule(
                flag_id=db_flag.id,
                attribute=rule.attribute,
                operator=rule.operator,
                value=rule.value,
            )
            self.db.add(db_rule)

        for override in flag_data.user_overrides:
            db_override = UserOverride(
                flag_id=db_flag.id, user_id=override.user_id, value=override.value
            )
            self.db.add(db_override)

        self.db.commit()
        # Refresh with relationships loaded
        stmt = (
            select(FeatureFlag)
            .where(FeatureFlag.id == db_flag.id)
            .options(
                selectinload(FeatureFlag.targeting_rules),
                selectinload(FeatureFlag.user_overrides),
            )
        )
        flag = self.db.execute(stmt).scalar_one()

        cache_key = f"flag:{flag.name}"
        self.redis.delete(cache_key)

        return FeatureFlagRead.model_validate(flag)

    def evaluate(
        self, flag_name: str, context: EvaluationRequest
    ) -> EvaluationResponse:
        flag = self.get_flag(flag_name)
        if not flag:
            return EvaluationResponse(
                flag_name=flag_name, is_enabled=False, reason="Flag not found"
            )

        if not flag.is_enabled:
            return EvaluationResponse(
                flag_name=flag_name, is_enabled=False, reason="Flag disabled globally"
            )

        # 1. Overrides
        for override in flag.user_overrides:
            if override.user_id == context.user_id:
                return EvaluationResponse(
                    flag_name=flag_name,
                    is_enabled=override.value,
                    reason="User override",
                )

        # 2. Targeting Rules
        for rule in flag.targeting_rules:
            if self._match_rule(rule, context.attributes):
                return EvaluationResponse(
                    flag_name=flag_name,
                    is_enabled=True,
                    reason=f"Matched rule: {rule.attribute}",
                )

        # 3. Percentage Rollout
        if flag.rollout_percentage < 100:
            if self._is_in_rollout(context.user_id, flag.name, flag.rollout_percentage):
                return EvaluationResponse(
                    flag_name=flag_name, is_enabled=True, reason="Rollout"
                )
            else:
                return EvaluationResponse(
                    flag_name=flag_name, is_enabled=False, reason="Rollout excluded"
                )

        return EvaluationResponse(
            flag_name=flag_name, is_enabled=True, reason="Default enabled"
        )

    def _match_rule(self, rule: TargetingRuleRead, attributes: dict[str, Any]) -> bool:
        attr_val = attributes.get(rule.attribute)
        if attr_val is None:
            return False

        val = str(attr_val)
        rule_val = str(rule.value)

        if rule.operator == "eq":
            return val == rule_val
        elif rule.operator == "neq":
            return val != rule_val
        elif rule.operator == "in":
            # value in DB is JSON, so pydantic model `rule.value` is the loaded object.
            # If it's a list, we check `val in list`.
            if isinstance(rule.value, list):
                return val in [str(v) for v in rule.value]
            return val in rule_val
        elif rule.operator == "gt":
            try:
                return float(val) > float(rule.value)
            except (ValueError, TypeError):
                return False
        elif rule.operator == "lt":
            try:
                return float(val) < float(rule.value)
            except (ValueError, TypeError):
                return False
        return False

    def _is_in_rollout(self, user_id: str, flag_name: str, percentage: int) -> bool:
        hash_input = f"{flag_name}:{user_id}".encode("utf-8")
        hash_val = int(hashlib.md5(hash_input).hexdigest(), 16)
        return (hash_val % 100) < percentage
