"""Tag model."""

import datetime as dt
from typing import TYPE_CHECKING

from sqlalchemy import String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.book import Book


class Tag(Base):
    __tablename__ = "tags"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    created_at: Mapped[dt.datetime] = mapped_column(
        default=dt.datetime.utcnow,
        server_default=func.now(),
    )

    # Many-to-many back-reference
    books: Mapped[list["Book"]] = relationship(
        secondary="book_tags",
        back_populates="tags",
        lazy="selectin",
    )
