"""Service for computing and caching reading statistics."""

import datetime as dt
import json
import logging

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import StatsError
from app.models.book import Book, book_tags
from app.models.rating import Rating
from app.models.session import ReadingSession
from app.models.stats_cache import StatsCache
from app.models.tag import Tag

logger = logging.getLogger(__name__)

# Cache is considered stale after this many seconds
_CACHE_TTL_SECONDS: int = 600  # 10 minutes


class StatsEngine:
    """Computes yearly reading statistics with an optional DB-backed cache."""

    @staticmethod
    async def get_stats(session: AsyncSession, year: int | None = None) -> dict:
        """Return reading statistics for *year* (defaults to current year).

        Checks the ``stats_cache`` table first; recomputes when stale or missing.
        """
        if year is None:
            year = dt.date.today().year

        # Try cache
        cached = await _load_cache(session, year)
        if cached is not None:
            return cached

        stats = await _compute_stats(session, year)
        await _save_cache(session, year, stats)
        return stats

    @staticmethod
    async def invalidate_cache(session: AsyncSession, year: int) -> None:
        """Delete the cached stats for *year* so the next read recomputes."""
        stmt = select(StatsCache).where(StatsCache.year == year)
        result = await session.execute(stmt)
        cache_row = result.scalars().first()
        if cache_row is not None:
            await session.delete(cache_row)
            await session.flush()
            logger.info("Stats cache invalidated for year %d.", year)


# ---------------------------------------------------------------------------
# Cache helpers
# ---------------------------------------------------------------------------

async def _load_cache(session: AsyncSession, year: int) -> dict | None:
    stmt = select(StatsCache).where(StatsCache.year == year)
    result = await session.execute(stmt)
    row = result.scalars().first()
    if row is None:
        return None

    if row.last_updated is not None:
        age = (dt.datetime.utcnow() - row.last_updated).total_seconds()
        if age > _CACHE_TTL_SECONDS:
            return None

    try:
        return json.loads(row.stats_json)
    except (json.JSONDecodeError, TypeError):
        logger.warning("Corrupt stats cache for year %d — recomputing.", year)
        return None


async def _save_cache(session: AsyncSession, year: int, stats: dict) -> None:
    stmt = select(StatsCache).where(StatsCache.year == year)
    result = await session.execute(stmt)
    row = result.scalars().first()

    payload = json.dumps(stats)
    if row is not None:
        row.stats_json = payload
        row.last_updated = dt.datetime.utcnow()
    else:
        row = StatsCache(year=year, stats_json=payload)
        session.add(row)

    await session.flush()


# ---------------------------------------------------------------------------
# Computation
# ---------------------------------------------------------------------------

async def _compute_stats(session: AsyncSession, year: int) -> dict:
    """Build the full stats payload for *year*."""
    start = dt.date(year, 1, 1)
    end = dt.date(year, 12, 31)

    books_over_time = await _books_over_time(session, start, end)
    pages_over_time = await _pages_over_time(session, start, end)
    genre_distribution = await _genre_distribution(session, start, end)
    ratings_distribution = await _ratings_distribution(session, start, end)
    streak_heatmap = await _streak_heatmap(session, start, end)

    total_books = sum(m["count"] for m in books_over_time)
    total_pages = sum(m["count"] for m in pages_over_time)

    # Total reading minutes
    stmt = (
        select(func.coalesce(func.sum(ReadingSession.duration_minutes), 0))
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
    )
    result = await session.execute(stmt)
    total_minutes: int = result.scalar() or 0

    return {
        "year": year,
        "total_books_read": total_books,
        "total_pages_read": total_pages,
        "total_reading_minutes": total_minutes,
        "books_read_over_time": books_over_time,
        "pages_read_over_time": pages_over_time,
        "genre_distribution": genre_distribution,
        "ratings_distribution": ratings_distribution,
        "streak_heatmap": streak_heatmap,
    }


async def _books_over_time(
    session: AsyncSession,
    start: dt.date,
    end: dt.date,
) -> list[dict]:
    """Distinct books per month."""
    # Group by month, count distinct book_ids
    month_expr = func.strftime("%Y-%m", ReadingSession.date)
    stmt = (
        select(
            month_expr.label("month"),
            func.count(func.distinct(ReadingSession.book_id)).label("count"),
        )
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
        .group_by(month_expr)
        .order_by(month_expr)
    )
    result = await session.execute(stmt)
    return [{"month": row.month, "count": row.count} for row in result.all()]


async def _pages_over_time(
    session: AsyncSession,
    start: dt.date,
    end: dt.date,
) -> list[dict]:
    """Total pages read per month."""
    month_expr = func.strftime("%Y-%m", ReadingSession.date)
    stmt = (
        select(
            month_expr.label("month"),
            func.coalesce(func.sum(ReadingSession.pages_read), 0).label("count"),
        )
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
        .group_by(month_expr)
        .order_by(month_expr)
    )
    result = await session.execute(stmt)
    return [{"month": row.month, "count": row.count} for row in result.all()]


async def _genre_distribution(
    session: AsyncSession,
    start: dt.date,
    end: dt.date,
) -> list[dict]:
    """Count tags (genres) for books that have sessions in the year."""
    # Sub-query: book_ids with sessions in the year
    book_ids_sq = (
        select(func.distinct(ReadingSession.book_id))
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
        .scalar_subquery()
    )

    stmt = (
        select(Tag.name.label("genre"), func.count().label("count"))
        .join(book_tags, book_tags.c.tag_id == Tag.id)
        .where(book_tags.c.book_id.in_(book_ids_sq))
        .group_by(Tag.name)
        .order_by(func.count().desc())
    )
    result = await session.execute(stmt)
    return [{"genre": row.genre, "count": row.count} for row in result.all()]


async def _ratings_distribution(
    session: AsyncSession,
    start: dt.date,
    end: dt.date,
) -> list[dict]:
    """Count ratings grouped by value for books read in the year."""
    book_ids_sq = (
        select(func.distinct(ReadingSession.book_id))
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
        .scalar_subquery()
    )

    stmt = (
        select(Rating.rating.label("rating"), func.count().label("count"))
        .where(Rating.book_id.in_(book_ids_sq))
        .group_by(Rating.rating)
        .order_by(Rating.rating)
    )
    result = await session.execute(stmt)
    return [{"rating": row.rating, "count": row.count} for row in result.all()]


async def _streak_heatmap(
    session: AsyncSession,
    start: dt.date,
    end: dt.date,
) -> list[dict]:
    """Number of reading sessions per day for the year (365-day matrix)."""
    stmt = (
        select(
            ReadingSession.date.label("date"),
            func.count().label("sessions"),
        )
        .where(ReadingSession.date >= start)
        .where(ReadingSession.date <= end)
        .group_by(ReadingSession.date)
        .order_by(ReadingSession.date)
    )
    result = await session.execute(stmt)
    return [
        {"date": str(row.date), "sessions": row.sessions}
        for row in result.all()
    ]
