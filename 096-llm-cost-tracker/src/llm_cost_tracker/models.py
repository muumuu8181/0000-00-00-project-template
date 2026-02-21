from datetime import datetime
from sqlalchemy import String, Float, Integer, ForeignKey, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base

class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, unique=True, index=True)
    # This could be the client's API key or a mapping key.
    # For this implementation, we assume the client sends `X-Project-Name` or similar,
    # but having an API key column allows us to use it for auth if we want.
    # Let's keep it simple: Project is identified by ID or Name.
    budget_limit: Mapped[float] = mapped_column(Float, default=0.0)
    current_spend: Mapped[float] = mapped_column(Float, default=0.0)

    request_logs: Mapped[list["RequestLog"]] = relationship(back_populates="project")

    def __repr__(self) -> str:
        return f"<Project(id={self.id}, name={self.name}, spend={self.current_spend}/{self.budget_limit})>"

class RequestLog(Base):
    __tablename__ = "request_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id"))
    model: Mapped[str] = mapped_column(String)
    input_tokens: Mapped[int] = mapped_column(Integer)
    output_tokens: Mapped[int] = mapped_column(Integer)
    cost: Mapped[float] = mapped_column(Float)
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    project: Mapped["Project"] = relationship(back_populates="request_logs")

    def __repr__(self) -> str:
        return f"<RequestLog(id={self.id}, project={self.project_id}, model={self.model}, cost={self.cost})>"
