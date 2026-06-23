"""Book model and many-to-many association tables."""

import datetime as dt
from typing import TYPE_CHECKING

from sqlalchemy import Column, ForeignKey, String, Table, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.highlight import Highlight
    from app.models.rating import Rating
    from app.models.review import Review
    from app.models.session import ReadingSession
    from app.models.shelf import Shelf
    from app.models.tag import Tag

# ---------------------------------------------------------------------------
# Many-to-many association tables
# ---------------------------------------------------------------------------
book_shelves = Table(
    "book_shelves",
    Base.metadata,
    Column(
        "book_id",
        ForeignKey("books.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "shelf_id",
        ForeignKey("shelves.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)

book_tags = Table(
    "book_tags",
    Base.metadata,
    Column(
        "book_id",
        ForeignKey("books.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "tag_id",
        ForeignKey("tags.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)


# ---------------------------------------------------------------------------
# Book model
# ---------------------------------------------------------------------------
class Book(Base):
    __tablename__ = "books"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String, nullable=False)
    author: Mapped[str] = mapped_column(String, nullable=False)
    isbn: Mapped[str | None] = mapped_column(String, unique=True, nullable=True)
    cover_url: Mapped[str | None] = mapped_column(String, nullable=True)
    created_at: Mapped[dt.datetime] = mapped_column(
        default=dt.datetime.utcnow,
        server_default=func.now(),
    )
    updated_at: Mapped[dt.datetime] = mapped_column(
        default=dt.datetime.utcnow,
        onupdate=dt.datetime.utcnow,
        server_default=func.now(),
    )

    # Many-to-many
    shelves: Mapped[list["Shelf"]] = relationship(
        secondary=book_shelves,
        back_populates="books",
        lazy="selectin",
    )
    tags: Mapped[list["Tag"]] = relationship(
        secondary=book_tags,
        back_populates="books",
        lazy="selectin",
    )

    # One-to-many
    sessions: Mapped[list["ReadingSession"]] = relationship(
        back_populates="book",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    highlights: Mapped[list["Highlight"]] = relationship(
        back_populates="book",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    ratings: Mapped[list["Rating"]] = relationship(
        back_populates="book",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    reviews: Mapped[list["Review"]] = relationship(
        back_populates="book",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
