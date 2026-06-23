"""YearInReview model."""

from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class YearInReview(Base):
    __tablename__ = "year_in_review"

    id: Mapped[int] = mapped_column(primary_key=True)
    year: Mapped[int] = mapped_column(Integer, unique=True, nullable=False)
    summary_json: Mapped[str] = mapped_column(String, nullable=False)
