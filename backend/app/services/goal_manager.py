"""Service for managing yearly reading goals and computing progress."""

import datetime as dt
import logging

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import DuplicateError, GoalValidationError, NotFoundError
from app.models.goal import ReadingGoal
from app.models.session import ReadingSession
from app.schemas.goal import GoalCreate, GoalUpdate

logger = logging.getLogger(__name__)


class GoalManager:
    """CRUD and progress computation for yearly reading goals."""

    @staticmethod
    async def get_goal(session: AsyncSession, year: int) -> ReadingGoal | None:
        """Return the reading goal for *year*, or ``None`` if none exists."""
        stmt = select(ReadingGoal).where(ReadingGoal.year == year)
        result = await session.execute(stmt)
        return result.scalars().first()

    @staticmethod
    async def create_goal(
        session: AsyncSession,
        data: GoalCreate,
    ) -> ReadingGoal:
        """Create a new reading goal.

        Raises
        ------
        DuplicateError
            If a goal for the requested year already exists.
        """
        existing = await GoalManager.get_goal(session, data.year)
        if existing is not None:
            raise DuplicateError(f"A reading goal for {data.year} already exists.")

        goal = ReadingGoal(
            year=data.year,
            goal_books=data.target_books,
        )
        session.add(goal)
        await session.flush()
        return goal

    @staticmethod
    async def update_goal(
        session: AsyncSession,
        goal_id: int,
        data: GoalUpdate,
    ) -> ReadingGoal | None:
        """Update an existing reading goal.

        Returns ``None`` when the goal is not found.
        """
        stmt = select(ReadingGoal).where(ReadingGoal.id == goal_id)
        result = await session.execute(stmt)
        goal = result.scalars().first()
        if goal is None:
            return None

        if data.target_books is not None:
            goal.goal_books = data.target_books

        await session.flush()
        return goal

    @staticmethod
    async def compute_progress(session: AsyncSession, year: int) -> dict:
        """Compute how many *distinct* books were finished in *year* and the
        percentage toward the yearly goal.

        Returns
        -------
        dict
            ``{"year": int, "books_read": int, "target_books": int, "progress_percent": float}``

        Raises
        ------
        GoalValidationError
            If no goal has been set for the requested year.
        """
        goal = await GoalManager.get_goal(session, year)
        if goal is None:
            raise GoalValidationError(f"No reading goal set for {year}.")

        start = dt.date(year, 1, 1)
        end = dt.date(year, 12, 31)

        # Count distinct books that have at least one session in the year
        stmt = (
            select(func.count(func.distinct(ReadingSession.book_id)))
            .where(ReadingSession.date >= start)
            .where(ReadingSession.date <= end)
        )
        result = await session.execute(stmt)
        books_read: int = result.scalar() or 0

        target = goal.goal_books
        progress_percent = round((books_read / target) * 100, 1) if target > 0 else 0.0

        return {
            "year": year,
            "books_read": books_read,
            "target_books": target,
            "progress_percent": progress_percent,
        }
