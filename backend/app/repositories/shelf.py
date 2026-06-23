"""Shelf repository — async CRUD with SQLAlchemy 2.0 select() style."""

from sqlalchemy import delete as sa_delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.book import Book, book_shelves
from app.models.shelf import Shelf
from app.schemas.shelf import ShelfCreate, ShelfUpdate

_DEFAULT_SHELF_NAMES = ["Want to Read", "Reading", "Finished"]


async def create(session: AsyncSession, data: ShelfCreate) -> Shelf:
    """Create a new shelf."""
    shelf = Shelf(**data.model_dump())
    session.add(shelf)
    await session.flush()
    await session.refresh(shelf)
    return shelf


async def get_all(session: AsyncSession) -> list[Shelf]:
    """Return all shelves with their books eagerly loaded."""
    stmt = select(Shelf).options(selectinload(Shelf.books)).order_by(Shelf.id)
    result = await session.execute(stmt)
    return list(result.scalars().all())


async def get_by_id(session: AsyncSession, shelf_id: int) -> Shelf | None:
    """Fetch a single shelf by id."""
    stmt = (
        select(Shelf)
        .where(Shelf.id == shelf_id)
        .options(selectinload(Shelf.books))
    )
    result = await session.execute(stmt)
    return result.scalar_one_or_none()


async def update(
    session: AsyncSession, shelf_id: int, data: ShelfUpdate
) -> Shelf | None:
    """Partially update a shelf. Returns updated shelf or None."""
    shelf = await get_by_id(session, shelf_id)
    if shelf is None:
        return None

    payload = data.model_dump(exclude_unset=True)
    for key, value in payload.items():
        setattr(shelf, key, value)

    await session.flush()
    await session.refresh(shelf)
    return shelf


async def delete(session: AsyncSession, shelf_id: int) -> bool:
    """Delete a shelf by id. Returns True if deleted, False if not found."""
    shelf = await get_by_id(session, shelf_id)
    if shelf is None:
        return False
    await session.delete(shelf)
    await session.flush()
    return True


async def assign_book(
    session: AsyncSession, book_id: int, shelf_ids: list[int]
) -> None:
    """Replace the shelves assigned to a book with the given shelf_ids."""
    # Remove existing shelf associations for this book
    stmt_del = sa_delete(book_shelves).where(book_shelves.c.book_id == book_id)
    await session.execute(stmt_del)

    # Insert new associations
    for sid in shelf_ids:
        stmt_ins = book_shelves.insert().values(book_id=book_id, shelf_id=sid)
        await session.execute(stmt_ins)

    await session.flush()


async def create_defaults(session: AsyncSession) -> None:
    """Create the default shelves (Want to Read, Reading, Finished) if they don't exist."""
    for name in _DEFAULT_SHELF_NAMES:
        stmt = select(Shelf).where(Shelf.name == name)
        result = await session.execute(stmt)
        existing = result.scalar_one_or_none()
        if existing is None:
            shelf = Shelf(name=name, is_default=True)
            session.add(shelf)

    await session.flush()
