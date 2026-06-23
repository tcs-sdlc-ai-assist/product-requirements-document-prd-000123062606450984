"""Public re-exports for all Pydantic schemas."""

from app.schemas.common import ErrorResponse, PaginatedResponse
from app.schemas.shelf import ShelfCreate, ShelfResponse, ShelfUpdate
from app.schemas.tag import TagCreate, TagResponse
from app.schemas.book import (
    BookCreate,
    BookResponse,
    BookSearchResponse,
    BookSearchResult,
    BookShelfAssign,
    BookShelfAssignResponse,
    BookTagAssign,
    BookTagAssignResponse,
    BookUpdate,
    ImportResult,
    ProgressResponse,
    ProgressUpdate,
    _rebuild_book_models,
)
from app.schemas.session import SessionCreate, SessionResponse
from app.schemas.highlight import HighlightCreate, HighlightResponse
from app.schemas.rating import RatingCreate, RatingResponse
from app.schemas.review import ReviewCreate, ReviewResponse
from app.schemas.goal import GoalCreate, GoalResponse, GoalUpdate
from app.schemas.streak import StreakResponse
from app.schemas.reminder import ReminderCreate, ReminderResponse, ReminderUpdate
from app.schemas.stats import (
    GenreCount,
    HeatmapEntry,
    MonthlyCount,
    RatingCount,
    StatsResponse,
)
from app.schemas.year_in_review import (
    FavoriteBook,
    MonthlyBreakdown,
    YearInReviewResponse,
)

# Resolve forward references in BookResponse (ShelfResponse, TagResponse)
# now that all schema modules have been imported.
_rebuild_book_models()

__all__ = [
    # common
    "ErrorResponse",
    "PaginatedResponse",
    # book
    "BookCreate",
    "BookResponse",
    "BookSearchResponse",
    "BookSearchResult",
    "BookShelfAssign",
    "BookShelfAssignResponse",
    "BookTagAssign",
    "BookTagAssignResponse",
    "BookUpdate",
    "ImportResult",
    "ProgressResponse",
    "ProgressUpdate",
    # shelf
    "ShelfCreate",
    "ShelfResponse",
    "ShelfUpdate",
    # tag
    "TagCreate",
    "TagResponse",
    # session
    "SessionCreate",
    "SessionResponse",
    # highlight
    "HighlightCreate",
    "HighlightResponse",
    # rating
    "RatingCreate",
    "RatingResponse",
    # review
    "ReviewCreate",
    "ReviewResponse",
    # goal
    "GoalCreate",
    "GoalResponse",
    "GoalUpdate",
    # streak
    "StreakResponse",
    # reminder
    "ReminderCreate",
    "ReminderResponse",
    "ReminderUpdate",
    # stats
    "GenreCount",
    "HeatmapEntry",
    "MonthlyCount",
    "RatingCount",
    "StatsResponse",
    # year in review
    "FavoriteBook",
    "MonthlyBreakdown",
    "YearInReviewResponse",
]
