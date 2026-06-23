"""Reading streak router."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.streak import StreakResponse
from app.services.streak_tracker import StreakTracker

logger = logging.getLogger(__name__)

router = APIRouter(tags=["streak"])


@router.get("", response_model=StreakResponse)
async def get_streak(
    db: Annotated[AsyncSession, Depends(get_db)],
) -> StreakResponse:
    """Return the current reading streak information."""
    streak = await StreakTracker.get_streak(db)
    return StreakResponse(
        current_streak=streak.current_streak,
        longest_streak=streak.longest_streak,
        last_read_date=streak.last_read_date,
    )
