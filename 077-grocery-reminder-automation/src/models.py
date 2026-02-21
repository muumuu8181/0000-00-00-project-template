from sqlalchemy import String, Float
from sqlalchemy.orm import Mapped, mapped_column
from .database import Base


class Item(Base):
    __tablename__ = "items"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, index=True)
    quantity: Mapped[float] = mapped_column(Float, default=0.0)
    min_threshold: Mapped[float] = mapped_column(Float, default=1.0)
    nfc_tag_id: Mapped[str | None] = mapped_column(
        String, unique=True, index=True, nullable=True
    )
