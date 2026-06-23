"""Reading statistics router."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.stats import StatsResponse
from app.services.stats_engine import StatsEngine

logger = logging.getLogger(__name__)

router = APIRouter(tags=["stats"])


@router.get("", response_model=StatsResponse)
async def get_stats(
    db: Annotated[AsyncSession, Depends(get_db)],
    year: int | None = Query(default=None, ge=2000),
) -> StatsResponse:
    """Return reading statistics for the given year (defaults to current year)."""
    stats = await StatsEngine.get_stats(db, year)
    return StatsResponse.model_validate(stats)
