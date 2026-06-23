"""Stats response schemas."""

from pydantic import BaseModel, ConfigDict, Field


class MonthlyCount(BaseModel):
    """A single month's count for time-series stats."""

    month: str
    count: int


class GenreCount(BaseModel):
    """Genre distribution entry."""

    genre: str
    count: int


class RatingCount(BaseModel):
    """Ratings distribution entry."""

    rating: int
    count: int


class HeatmapEntry(BaseModel):
    """Streak heatmap entry for a single date."""

    date: str
    sessions: int


class StatsResponse(BaseModel):
    """Yearly reading statistics returned by GET /api/v1/stats."""

    year: int
    total_books_read: int = 0
    total_pages_read: int = 0
    total_reading_minutes: int = 0
    books_read_over_time: list[MonthlyCount] = Field(default_factory=list)
    pages_read_over_time: list[MonthlyCount] = Field(default_factory=list)
    genre_distribution: list[GenreCount] = Field(default_factory=list)
    ratings_distribution: list[RatingCount] = Field(default_factory=list)
    streak_heatmap: list[HeatmapEntry] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)
