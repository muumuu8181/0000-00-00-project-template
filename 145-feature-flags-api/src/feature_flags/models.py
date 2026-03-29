from typing import Any, List, Optional

from sqlalchemy import JSON, Boolean, ForeignKey, Integer, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class FeatureFlag(Base):
    __tablename__ = "feature_flags"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, unique=True, index=True)
    description: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    rollout_percentage: Mapped[int] = mapped_column(Integer, default=100)

    targeting_rules: Mapped[List["TargetingRule"]] = relationship(
        back_populates="flag", cascade="all, delete-orphan"
    )
    user_overrides: Mapped[List["UserOverride"]] = relationship(
        back_populates="flag", cascade="all, delete-orphan"
    )


class TargetingRule(Base):
    __tablename__ = "targeting_rules"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    flag_id: Mapped[int] = mapped_column(ForeignKey("feature_flags.id"))
    attribute: Mapped[str] = mapped_column(String)
    operator: Mapped[str] = mapped_column(String)
    value: Mapped[Any] = mapped_column(JSON)

    flag: Mapped["FeatureFlag"] = relationship(back_populates="targeting_rules")


class UserOverride(Base):
    __tablename__ = "user_overrides"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    flag_id: Mapped[int] = mapped_column(ForeignKey("feature_flags.id"))
    user_id: Mapped[str] = mapped_column(String, index=True)
    value: Mapped[bool] = mapped_column(Boolean)

    flag: Mapped["FeatureFlag"] = relationship(back_populates="user_overrides")
