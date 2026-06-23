"""Rating repository — async CRUD with SQLAlchemy 2.0 select() style."""

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.rating import Rating
from app.schemas.rating import RatingCreate


async def set_rating(
    session: AsyncSession, book_id: int, data: RatingCreate
) -> Rating:
    """Upsert a rating for a book — update if exists, create otherwise."""
    stmt = select(Rating).where(Rating.book_id == book_id)
    result = await session.execute(stmt)
    existing = result.scalar_one_or_none()

    if existing is not None:
        existing.rating = data.rating
        await session.flush()
        await session.refresh(existing)
        return existing

    rating = Rating(book_id=book_id, rating=data.rating)
    session.add(rating)
    await session.flush()
    await session.refresh(rating)
    return rating


async def get_by_book(session: AsyncSession, book_id: int) -> Rating | None:
    """Return the rating for a given book, or None."""
    stmt = select(Rating).where(Rating.book_id == book_id)
    result = await session.execute(stmt)
    return result.scalar_one_or_none()
