"""ReadingGoal model."""

import datetime as dt

from sqlalchemy import Integer, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class ReadingGoal(Base):
    __tablename__ = "reading_goals"

    id: Mapped[int] = mapped_column(primary_key=True)
    year: Mapped[int] = mapped_column(Integer, unique=True, nullable=False)
    goal_books: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[dt.datetime] = mapped_column(
        default=dt.datetime.utcnow,
        server_default=func.now(),
    )
