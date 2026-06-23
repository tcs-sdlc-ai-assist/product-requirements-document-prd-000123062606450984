"""Service for tracking daily reading streaks."""

import datetime as dt
import logging

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.streak import ReadingStreak

logger = logging.getLogger(__name__)


class StreakTracker:
    """Manages the singleton reading-streak record."""

    @staticmethod
    async def get_streak(session: AsyncSession) -> ReadingStreak:
        """Return the current streak record, creating one if it does not exist."""
        stmt = select(ReadingStreak)
        result = await session.execute(stmt)
        streak = result.scalars().first()
        if streak is not None:
            return streak

        streak = ReadingStreak(current_streak=0, longest_streak=0, last_read_date=None)
        session.add(streak)
        await session.flush()
        return streak

    @staticmethod
    async def update_streak(
        session: AsyncSession,
        read_date: dt.date,
    ) -> ReadingStreak:
        """Update the streak based on *read_date*.

        Rules
        -----
        * If *read_date* equals ``last_read_date`` → no change (already counted).
        * If *read_date* is exactly one day after ``last_read_date`` → increment
          ``current_streak``.
        * Otherwise → reset ``current_streak`` to 1.
        * ``longest_streak`` is updated whenever ``current_streak`` exceeds it.

        Returns the updated :class:`ReadingStreak`.
        """
        streak = await StreakTracker.get_streak(session)

        if streak.last_read_date == read_date:
            # Same day — nothing to update
            return streak

        if (
            streak.last_read_date is not None
            and read_date == streak.last_read_date + dt.timedelta(days=1)
        ):
            streak.current_streak += 1
        else:
            streak.current_streak = 1

        streak.last_read_date = read_date

        if streak.current_streak > streak.longest_streak:
            streak.longest_streak = streak.current_streak

        await session.flush()
        logger.debug(
            "Streak updated: current=%d, longest=%d, last_read=%s",
            streak.current_streak,
            streak.longest_streak,
            streak.last_read_date,
        )
        return streak
