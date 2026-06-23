"""Book repository — async CRUD with SQLAlchemy 2.0 select() style."""

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.book import Book, book_shelves, book_tags
from app.schemas.book import BookCreate, BookUpdate


async def create(session: AsyncSession, data: BookCreate) -> Book:
    """Create a new book and return it."""
    payload = data.model_dump(exclude_unset=True)
    # Only keep keys that correspond to actual Book columns
    valid_keys = {c.key for c in Book.__table__.columns}
    filtered = {k: v for k, v in payload.items() if k in valid_keys}
    book = Book(**filtered)
    session.add(book)
    await session.flush()
    await session.refresh(book)
    return book


async def get_by_id(session: AsyncSession, book_id: int) -> Book | None:
    """Fetch a single book by id with shelves and tags eagerly loaded."""
    stmt = (
        select(Book)
        .where(Book.id == book_id)
        .options(selectinload(Book.shelves), selectinload(Book.tags))
    )
    result = await session.execute(stmt)
    return result.scalar_one_or_none()


async def search(
    session: AsyncSession,
    query: str | None,
    page: int,
    page_size: int,
) -> tuple[list[Book], int]:
    """Search books by title/author with LIKE, returning (items, total_count)."""
    base = select(Book)
    count_base = select(func.count(Book.id))

    if query:
        like_pattern = f"%{query}%"
        filter_clause = Book.title.ilike(like_pattern) | Book.author.ilike(like_pattern)
        base = base.where(filter_clause)
        count_base = count_base.where(filter_clause)

    # Total count
    count_result = await session.execute(count_base)
    total = count_result.scalar_one()

    # Paginated items
    offset = (page - 1) * page_size
    stmt = (
        base
        .options(selectinload(Book.shelves), selectinload(Book.tags))
        .order_by(Book.id.desc())
        .offset(offset)
        .limit(page_size)
    )
    result = await session.execute(stmt)
    items = list(result.scalars().all())
    return items, total


async def get_all(session: AsyncSession) -> list[Book]:
    """Return every book (used by the stats engine)."""
    stmt = select(Book).options(
        selectinload(Book.shelves),
        selectinload(Book.tags),
        selectinload(Book.sessions),
        selectinload(Book.ratings),
    )
    result = await session.execute(stmt)
    return list(result.scalars().all())


async def update(
    session: AsyncSession, book_id: int, data: BookUpdate
) -> Book | None:
    """Partially update a book. Returns the updated book or None if not found."""
    book = await get_by_id(session, book_id)
    if book is None:
        return None

    payload = data.model_dump(exclude_unset=True)
    valid_keys = {c.key for c in Book.__table__.columns}
    for key, value in payload.items():
        if key in valid_keys:
            setattr(book, key, value)

    await session.flush()
    await session.refresh(book)
    return book


async def delete(session: AsyncSession, book_id: int) -> bool:
    """Delete a book by id. Returns True if deleted, False if not found."""
    book = await get_by_id(session, book_id)
    if book is None:
        return False
    await session.delete(book)
    await session.flush()
    return True
