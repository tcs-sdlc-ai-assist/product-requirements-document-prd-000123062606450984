"""Review repository — async CRUD with SQLAlchemy 2.0 select() style."""

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.review import Review
from app.schemas.review import ReviewCreate


async def set_review(
    session: AsyncSession, book_id: int, data: ReviewCreate
) -> Review:
    """Upsert a review for a book — update if exists, create otherwise."""
    stmt = select(Review).where(Review.book_id == book_id)
    result = await session.execute(stmt)
    existing = result.scalar_one_or_none()

    if existing is not None:
        existing.review = data.review
        await session.flush()
        await session.refresh(existing)
        return existing

    review = Review(book_id=book_id, review=data.review)
    session.add(review)
    await session.flush()
    await session.refresh(review)
    return review


async def get_by_book(session: AsyncSession, book_id: int) -> Review | None:
    """Return the review for a given book, or None."""
    stmt = select(Review).where(Review.book_id == book_id)
    result = await session.execute(stmt)
    return result.scalar_one_or_none()
