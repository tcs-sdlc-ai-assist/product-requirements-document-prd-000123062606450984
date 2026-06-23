"""Service for generating a year-in-review summary."""

import datetime as dt
import json
import logging

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.book import Book, book_tags
from app.models.highlight import Highlight
from app.models.rating import Rating
from app.models.session import ReadingSession
from app.models.streak import ReadingStreak
from app.models.tag import Tag
from app.models.year_in_review import YearInReview as YearInReviewModel

logger = logging.getLogger(__name__)


class YearInReview:
    """Aggregates and caches a year-in-review summary."""

    @staticmethod
    async def get_summary(session: AsyncSession, year: int) -> dict:
        """Return the year-in-review summary for *year*.

        If a cached row exists in the ``year_in_review`` table it is returned
        directly; otherwise the summary is computed, persisted, and returned.
        """
        # Check cache
        cached = await _load_cached_summary(session, year)
        if cached is not None:
            return cached

        summary = await _compute_summary(session, year)
        await _save_summary(session, year, summary)
        return summary


# ---------------------------------------------------------------------------
# Cache helpers
# ---------------------------------------------------------------------------

async def _load_cached_summary(session: AsyncSession, year: int) -> dict | None:
    stmt = select(YearInReviewModel).where(YearInReviewModel.year == year)
    result = await session.execute(stmt)
    row = result.scalars().first()
    if row is None:
        return None
    try:
        return json.loads(row.summary_json)
    except (json.JSONDecodeError, TypeError):
        logger.warning("Corrupt year-in-review cache for %d — recomputing.", year)
        return None


async def _save_summary(session: AsyncSession, year: int, summary: dict) -> None:
    stmt = select(YearInReviewModel).where(YearInReviewModel.year == year)
    result = await session.execute(stmt)
    row = result.scalars().first()

    payload = json.dumps(summary)
    if row is not None:
        row.summary_json = payload
    else:
        row = YearInReviewModel(year=year, summary_json=payload)
        session.add(row)

    await session.flush()


# ---------------------------------------------------------------------------
# Computation
# ---------------------------------------------------------------------------

async def _compute_summary(session: AsyncSession, year: int) -> dict:
    start = dt.date(year, 1, 1)
    end = dt.date(year, 12, 31)

    # Total distinct books read
    stmt_books = (
        select(func.count(func.distinct(ReadingSession.book_id)))
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
    )
    total_books: int = (await session.execute(stmt_books)).scalar() or 0

    # Total pages
    stmt_pages = (
        select(func.coalesce(func.sum(ReadingSession.pages_read), 0))
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
    )
    total_pages: int = (await session.execute(stmt_pages)).scalar() or 0

    # Total reading minutes
    stmt_minutes = (
        select(func.coalesce(func.sum(ReadingSession.duration_minutes), 0))
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
    )
    total_minutes: int = (await session.execute(stmt_minutes)).scalar() or 0

    # Top genres (tags)
    top_genres = await _top_genres(session, start, end)

    # Average rating for books read in the year
    avg_rating = await _average_rating(session, start, end)

    # Longest streak (from the singleton streak record)
    longest_streak = await _longest_streak(session)

    # Total highlights for books read in the year
    total_highlights = await _total_highlights(session, start, end)

    # Favorite book (highest rated)
    favorite_book = await _favorite_book(session, start, end)

    # Monthly breakdown
    monthly_breakdown = await _monthly_breakdown(session, start, end)

    return {
        "year": year,
        "total_books_read": total_books,
        "total_pages_read": total_pages,
        "total_reading_minutes": total_minutes,
        "top_genres": top_genres,
        "average_rating": avg_rating,
        "longest_streak": longest_streak,
        "total_highlights": total_highlights,
        "favorite_book": favorite_book,
        "monthly_breakdown": monthly_breakdown,
    }


async def _top_genres(
    session: AsyncSession,
    start: dt.date,
    end: dt.date,
    limit: int = 5,
) -> list[str]:
    book_ids_sq = (
        select(func.distinct(ReadingSession.book_id))
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
        .scalar_subquery()
    )
    stmt = (
        select(Tag.name)
        .join(book_tags, book_tags.c.tag_id == Tag.id)
        .where(book_tags.c.book_id.in_(book_ids_sq))
        .group_by(Tag.name)
        .order_by(func.count().desc())
        .limit(limit)
    )
    result = await session.execute(stmt)
    return [row[0] for row in result.all()]


async def _average_rating(
    session: AsyncSession,
    start: dt.date,
    end: dt.date,
) -> float:
    book_ids_sq = (
        select(func.distinct(ReadingSession.book_id))
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
        .scalar_subquery()
    )
    stmt = select(func.avg(Rating.rating)).where(Rating.book_id.in_(book_ids_sq))
    result = await session.execute(stmt)
    avg = result.scalar()
    return round(float(avg), 2) if avg is not None else 0.0


async def _longest_streak(session: AsyncSession) -> int:
    stmt = select(ReadingStreak.longest_streak)
    result = await session.execute(stmt)
    value = result.scalar()
    return value if value is not None else 0


async def _total_highlights(
    session: AsyncSession,
    start: dt.date,
    end: dt.date,
) -> int:
    book_ids_sq = (
        select(func.distinct(ReadingSession.book_id))
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
        .scalar_subquery()
    )
    stmt = select(func.count()).select_from(Highlight).where(
        Highlight.book_id.in_(book_ids_sq)
    )
    result = await session.execute(stmt)
    return result.scalar() or 0


async def _favorite_book(
    session: AsyncSession,
    start: dt.date,
    end: dt.date,
) -> dict | None:
    """Return the highest-rated book read in the year, or ``None``."""
    book_ids_sq = (
        select(func.distinct(ReadingSession.book_id))
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
        .scalar_subquery()
    )
    stmt = (
        select(Rating)
        .where(Rating.book_id.in_(book_ids_sq))
        .order_by(Rating.rating.desc())
        .limit(1)
    )
    result = await session.execute(stmt)
    top_rating = result.scalars().first()
    if top_rating is None:
        return None

    book_stmt = select(Book).where(Book.id == top_rating.book_id)
    book_result = await session.execute(book_stmt)
    book = book_result.scalars().first()
    if book is None:
        return None

    return {
        "id": book.id,
        "title": book.title,
        "author": book.author,
        "rating": top_rating.rating,
    }


async def _monthly_breakdown(
    session: AsyncSession,
    start: dt.date,
    end: dt.date,
) -> list[dict]:
    month_expr = func.strftime("%Y-%m", ReadingSession.date)
    stmt = (
        select(
            month_expr.label("month"),
            func.count(func.distinct(ReadingSession.book_id)).label("books"),
            func.coalesce(func.sum(ReadingSession.pages_read), 0).label("pages"),
        )
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
        .group_by(month_expr)
        .order_by(month_expr)
    )
    result = await session.execute(stmt)
    return [
        {"month": row.month, "books": row.books, "pages": row.pages}
        for row in result.all()
    ]
