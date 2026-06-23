"""Import all models so Base.metadata registers every table."""

from app.models.book import Book, book_shelves, book_tags
from app.models.goal import ReadingGoal
from app.models.highlight import Highlight
from app.models.rating import Rating
from app.models.reminder import Reminder
from app.models.review import Review
from app.models.session import ReadingSession
from app.models.shelf import Shelf
from app.models.stats_cache import StatsCache
from app.models.streak import ReadingStreak
from app.models.tag import Tag
from app.models.year_in_review import YearInReview

__all__ = [
    "Book",
    "book_shelves",
    "book_tags",
    "Highlight",
    "Rating",
    "ReadingGoal",
    "ReadingSession",
    "ReadingStreak",
    "Reminder",
    "Review",
    "Shelf",
    "StatsCache",
    "Tag",
    "YearInReview",
]
