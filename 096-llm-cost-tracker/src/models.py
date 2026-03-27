from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import String, Float, Integer, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[str] = mapped_column(
        String, primary_key=True
    )  # Using string ID like 'proj-123'
    name: Mapped[str] = mapped_column(String, nullable=True)
    budget_limit: Mapped[float] = mapped_column(Float, default=10.0)

    # We can aggregate from logs or store a running total. Storing is faster for budget checks.
    current_cost: Mapped[float] = mapped_column(Float, default=0.0)

    logs: Mapped[list["RequestLog"]] = relationship(back_populates="project")


class RequestLog(Base):
    __tablename__ = "request_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_id: Mapped[str] = mapped_column(ForeignKey("projects.id"))
    user_id: Mapped[Optional[str]] = mapped_column(String, nullable=True)

    timestamp: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )

    provider: Mapped[str] = mapped_column(String)  # openai, anthropic
    model: Mapped[str] = mapped_column(String)

    input_tokens: Mapped[int] = mapped_column(Integer, default=0)
    output_tokens: Mapped[int] = mapped_column(Integer, default=0)
    total_cost: Mapped[float] = mapped_column(Float, default=0.0)

    status_code: Mapped[int] = mapped_column(Integer, default=200)

    project: Mapped["Project"] = relationship(back_populates="logs")
