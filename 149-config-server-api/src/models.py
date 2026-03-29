from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.database import Base


class Service(Base):
    __tablename__ = "services"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String, unique=True, index=True)

    configs: Mapped[list["ConfigVersion"]] = relationship(back_populates="service")


class Environment(Base):
    __tablename__ = "environments"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String, unique=True, index=True)

    configs: Mapped[list["ConfigVersion"]] = relationship(back_populates="environment")


class ConfigVersion(Base):
    __tablename__ = "config_versions"

    id: Mapped[int] = mapped_column(primary_key=True)
    service_id: Mapped[int] = mapped_column(ForeignKey("services.id"))
    environment_id: Mapped[int] = mapped_column(ForeignKey("environments.id"))
    version: Mapped[int] = mapped_column(Integer)
    config_data: Mapped[str] = mapped_column(Text)  # Storing as JSON/YAML string
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )

    service: Mapped["Service"] = relationship(back_populates="configs")
    environment: Mapped["Environment"] = relationship(back_populates="configs")

    __table_args__ = (
        UniqueConstraint(
            "service_id", "environment_id", "version", name="_service_env_version_uc"
        ),
    )
