"""ReadingSession repository — async CRUD with SQLAlchemy 2.0 select() style."""

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.session import ReadingSession
from app.schemas.session import SessionCreate


async def create(
    session: AsyncSession, book_id: int, data: SessionCreate
) -> ReadingSession:
    """Create a new reading session for a book."""
    payload = data.model_dump(exclude_unset=True)
    # Only keep keys that correspond to actual ReadingSession columns
    valid_keys = {c.key for c in ReadingSession.__table__.columns}
    filtered = {k: v for k, v in payload.items() if k in valid_keys}
    reading_session = ReadingSession(book_id=book_id, **filtered)
    session.add(reading_session)
    await session.flush()
    await session.refresh(reading_session)
    return reading_session


async def get_by_book(
    session: AsyncSession, book_id: int, page: int, page_size: int
) -> tuple[list[ReadingSession], int]:
    """Return paginated reading sessions for a book and total count."""
    base = select(ReadingSession).where(ReadingSession.book_id == book_id)
    count_stmt = select(func.count(ReadingSession.id)).where(
        ReadingSession.book_id == book_id
    )

    count_result = await session.execute(count_stmt)
    total = count_result.scalar_one()

    offset = (page - 1) * page_size
    stmt = base.order_by(ReadingSession.date.desc()).offset(offset).limit(page_size)
    result = await session.execute(stmt)
    items = list(result.scalars().all())
    return items, total


async def get_all(session: AsyncSession) -> list[ReadingSession]:
    """Return every reading session across all books (used by the stats engine)."""
    stmt = select(ReadingSession).order_by(ReadingSession.date.desc())
    result = await session.execute(stmt)
    return list(result.scalars().all())
