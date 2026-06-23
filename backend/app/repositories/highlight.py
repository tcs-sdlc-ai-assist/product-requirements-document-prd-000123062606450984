"""Highlight repository — async CRUD with SQLAlchemy 2.0 select() style."""

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.highlight import Highlight
from app.schemas.highlight import HighlightCreate


async def create(
    session: AsyncSession, book_id: int, data: HighlightCreate
) -> Highlight:
    """Create a new highlight for a book."""
    highlight = Highlight(
        book_id=book_id,
        text=data.text,
        page=data.page,
    )
    session.add(highlight)
    await session.flush()
    await session.refresh(highlight)
    return highlight


async def get_by_book(session: AsyncSession, book_id: int) -> list[Highlight]:
    """Return all highlights for a given book."""
    stmt = (
        select(Highlight)
        .where(Highlight.book_id == book_id)
        .order_by(Highlight.created_at.desc())
    )
    result = await session.execute(stmt)
    return list(result.scalars().all())
