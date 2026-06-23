"""ReadingStreak model."""

import datetime as dt

from sqlalchemy import Date, Integer
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class ReadingStreak(Base):
    __tablename__ = "reading_streaks"

    id: Mapped[int] = mapped_column(primary_key=True)
    current_streak: Mapped[int] = mapped_column(Integer, default=0)
    longest_streak: Mapped[int] = mapped_column(Integer, default=0)
    last_read_date: Mapped[dt.date | None] = mapped_column(Date, nullable=True)
