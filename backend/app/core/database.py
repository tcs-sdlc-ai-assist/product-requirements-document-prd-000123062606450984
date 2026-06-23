"""Async SQLAlchemy engine, session factory, declarative base, and helpers."""

import logging
from collections.abc import AsyncGenerator
from pathlib import Path

from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Ensure the parent directory for a file-based SQLite DB exists.
# SQLite creates the *file* but never its parent directory, so a nested path
# like ``./data/margin.db`` would raise ``sqlite3.OperationalError: unable to
# open database file`` on the first connect if ``data/`` is missing.
# ---------------------------------------------------------------------------
def _ensure_sqlite_parent_dir(database_url: str) -> None:
    """Create the parent directory for a file-based SQLite database (no-op otherwise)."""
    url = make_url(database_url)
    if (
        not url.drivername.startswith("sqlite")
        or not url.database
        or url.database == ":memory:"
    ):
        return
    parent = Path(url.database).parent
    parent.mkdir(parents=True, exist_ok=True)
    logger.debug("Ensured SQLite parent directory exists: %s", parent)


_ensure_sqlite_parent_dir(settings.DATABASE_URL)

# ---------------------------------------------------------------------------
# Engine & session factory — no side-effects beyond object creation.
# ---------------------------------------------------------------------------
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False},
)

async_session_factory = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


# ---------------------------------------------------------------------------
# Declarative base for all ORM models.
# ---------------------------------------------------------------------------
class Base(DeclarativeBase):
    """Shared declarative base — every ORM model inherits from this."""


# ---------------------------------------------------------------------------
# Dependency-injection helper for FastAPI routes.
# ---------------------------------------------------------------------------
async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Yield an async session; commit on success, rollback on error."""
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise


# ---------------------------------------------------------------------------
# Table creation helper (called from the app lifespan).
# ---------------------------------------------------------------------------
async def create_tables() -> None:
    """Create all tables registered on ``Base.metadata``.

    Also ensures the SQLite parent directory exists (idempotent).
    """
    _ensure_sqlite_parent_dir(settings.DATABASE_URL)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database tables created / verified.")
