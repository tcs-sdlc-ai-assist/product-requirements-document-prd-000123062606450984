"""StatsCache model."""

import datetime as dt

from sqlalchemy import Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class StatsCache(Base):
    __tablename__ = "stats_cache"

    id: Mapped[int] = mapped_column(primary_key=True)
    year: Mapped[int] = mapped_column(Integer, unique=True, nullable=False)
    stats_json: Mapped[str] = mapped_column(String, nullable=False)
    last_updated: Mapped[dt.datetime | None] = mapped_column(
        default=dt.datetime.utcnow,
        server_default=func.now(),
        onupdate=dt.datetime.utcnow,
        nullable=True,
    )
