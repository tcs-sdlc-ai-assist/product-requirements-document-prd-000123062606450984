"""Year-in-review response schemas."""

from pydantic import BaseModel, ConfigDict, Field


class FavoriteBook(BaseModel):
    """The highest-rated book of the year."""

    id: int
    title: str
    author: str
    rating: int | None = None


class MonthlyBreakdown(BaseModel):
    """Monthly reading breakdown entry."""

    month: str
    books: int
    pages: int


class YearInReviewResponse(BaseModel):
    """Year-in-review summary returned by GET /api/v1/year-in-review."""

    year: int
    total_books_read: int = 0
    total_pages_read: int = 0
    total_reading_minutes: int = 0
    top_genres: list[str] = Field(default_factory=list)
    average_rating: float = 0.0
    longest_streak: int = 0
    total_highlights: int = 0
    favorite_book: FavoriteBook | None = None
    monthly_breakdown: list[MonthlyBreakdown] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)
