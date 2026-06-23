"""Tag repository — async CRUD with SQLAlchemy 2.0 select() style."""

from sqlalchemy import delete as sa_delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.book import book_tags
from app.models.tag import Tag
from app.schemas.tag import TagCreate


async def create(session: AsyncSession, data: TagCreate) -> Tag:
    """Create a new tag."""
    tag = Tag(**data.model_dump())
    session.add(tag)
    await session.flush()
    await session.refresh(tag)
    return tag


async def get_all(session: AsyncSession) -> list[Tag]:
    """Return all tags with their books eagerly loaded."""
    stmt = select(Tag).options(selectinload(Tag.books)).order_by(Tag.id)
    result = await session.execute(stmt)
    return list(result.scalars().all())


async def delete(session: AsyncSession, tag_id: int) -> bool:
    """Delete a tag by id. Returns True if deleted, False if not found."""
    stmt = select(Tag).where(Tag.id == tag_id)
    result = await session.execute(stmt)
    tag = result.scalar_one_or_none()
    if tag is None:
        return False
    await session.delete(tag)
    await session.flush()
    return True


async def assign_book(
    session: AsyncSession, book_id: int, tag_ids: list[int]
) -> None:
    """Replace the tags assigned to a book with the given tag_ids."""
    # Remove existing tag associations for this book
    stmt_del = sa_delete(book_tags).where(book_tags.c.book_id == book_id)
    await session.execute(stmt_del)

    # Insert new associations
    for tid in tag_ids:
        stmt_ins = book_tags.insert().values(book_id=book_id, tag_id=tid)
        await session.execute(stmt_ins)

    await session.flush()
