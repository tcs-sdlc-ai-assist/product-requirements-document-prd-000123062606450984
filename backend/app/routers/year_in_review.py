"""Year-in-review router."""

import datetime as dt
import logging
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.year_in_review import YearInReviewResponse
from app.services.year_in_review import YearInReview

logger = logging.getLogger(__name__)

router = APIRouter(tags=["year-in-review"])


@router.get("", response_model=YearInReviewResponse)
async def get_year_in_review(
    db: Annotated[AsyncSession, Depends(get_db)],
    year: int | None = Query(default=None, ge=2000),
) -> YearInReviewResponse:
    """Return the year-in-review summary (defaults to current year)."""
    if year is None:
        year = dt.date.today().year
    summary = await YearInReview.get_summary(db, year)
    return YearInReviewResponse.model_validate(summary)
