"""Margin Reading Tracker — FastAPI entry point."""

import logging
from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.database import async_session_factory, create_tables
from app.repositories.shelf import create_defaults as seed_default_shelves
from app.services.reminder_scheduler import start_scheduler, stop_scheduler
from app.routers import (
    books,
    goals,
    health,
    reminder,
    shelves,
    stats,
    streak,
    tags,
    year_in_review,
)

logger = logging.getLogger(__name__)

settings = get_settings()


@asynccontextmanager
async def lifespan(application: FastAPI) -> AsyncGenerator[None, None]:
    """Startup / shutdown lifecycle."""
    # --- Startup ---
    logger.info("Creating database tables …")
    await create_tables()

    # Seed default shelves
    async with async_session_factory() as session:
        try:
            await seed_default_shelves(session)
            await session.commit()
            logger.info("Default shelves seeded.")
        except Exception:
            await session.rollback()
            logger.exception("Failed to seed default shelves.")
            raise

    # Start the background reminder scheduler
    start_scheduler()

    yield

    # --- Shutdown ---
    stop_scheduler()
    logger.info("Reminder scheduler stopped.")


app = FastAPI(
    title="Margin Reading Tracker",
    version="0.1.0",
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# CORS
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Routers — prefix set here ONLY (router files must NOT set prefix=)
# ---------------------------------------------------------------------------
app.include_router(books.router, prefix="/api/v1/books", tags=["Books"])
app.include_router(shelves.router, prefix="/api/v1/shelves", tags=["Shelves"])
app.include_router(tags.router, prefix="/api/v1/tags", tags=["Tags"])
app.include_router(goals.router, prefix="/api/v1/goals", tags=["Goals"])
app.include_router(streak.router, prefix="/api/v1/streak", tags=["Streak"])
app.include_router(reminder.router, prefix="/api/v1/reminder", tags=["Reminder"])
app.include_router(stats.router, prefix="/api/v1/stats", tags=["Stats"])
app.include_router(
    year_in_review.router, prefix="/api/v1/year-in-review", tags=["Year in Review"]
)
app.include_router(health.router, prefix="/api", tags=["Health"])
