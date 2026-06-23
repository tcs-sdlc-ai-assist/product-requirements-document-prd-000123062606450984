"""Reading goals router."""

import datetime as dt
import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import DuplicateError, GoalValidationError
from app.schemas.goal import GoalCreate, GoalResponse, GoalUpdate
from app.services.goal_manager import GoalManager

logger = logging.getLogger(__name__)

router = APIRouter(tags=["goals"])


@router.get("", response_model=list[GoalResponse])
async def list_goals(
    db: Annotated[AsyncSession, Depends(get_db)],
    year: int | None = Query(default=None, ge=2000),
) -> list[GoalResponse]:
    """List reading goals, optionally filtered by year.

    When *year* is provided only that year's goal is returned (as a
    single-element list); otherwise all goals are returned with their
    computed progress.
    """
    from sqlalchemy import select

    from app.models.goal import ReadingGoal

    if year is not None:
        goal = await GoalManager.get_goal(db, year)
        if goal is None:
            return []
        try:
            progress = await GoalManager.compute_progress(db, year)
        except GoalValidationError:
            progress = {"books_read": 0, "progress_percent": 0.0}
        return [
            GoalResponse(
                id=goal.id,
                year=goal.year,
                target_books=goal.goal_books,
                books_read=progress.get("books_read", 0),
                progress_percent=progress.get("progress_percent", 0.0),
                created_at=goal.created_at,
            )
        ]

    stmt = select(ReadingGoal).order_by(ReadingGoal.year.desc())
    result = await db.execute(stmt)
    goals = result.scalars().all()

    responses: list[GoalResponse] = []
    for g in goals:
        try:
            progress = await GoalManager.compute_progress(db, g.year)
        except GoalValidationError:
            progress = {"books_read": 0, "progress_percent": 0.0}
        responses.append(
            GoalResponse(
                id=g.id,
                year=g.year,
                target_books=g.goal_books,
                books_read=progress.get("books_read", 0),
                progress_percent=progress.get("progress_percent", 0.0),
                created_at=g.created_at,
            )
        )
    return responses


@router.post("", response_model=GoalResponse, status_code=201)
async def create_goal(
    data: GoalCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> GoalResponse:
    """Create a new yearly reading goal."""
    try:
        goal = await GoalManager.create_goal(db, data)
    except DuplicateError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc

    return GoalResponse(
        id=goal.id,
        year=goal.year,
        target_books=goal.goal_books,
        books_read=0,
        progress_percent=0.0,
        created_at=goal.created_at,
    )


@router.put("/{goal_id}", response_model=GoalResponse)
async def update_goal(
    goal_id: int,
    data: GoalUpdate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> GoalResponse:
    """Update an existing reading goal."""
    goal = await GoalManager.update_goal(db, goal_id, data)
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found.")

    try:
        progress = await GoalManager.compute_progress(db, goal.year)
    except GoalValidationError:
        progress = {"books_read": 0, "progress_percent": 0.0}

    return GoalResponse(
        id=goal.id,
        year=goal.year,
        target_books=goal.goal_books,
        books_read=progress.get("books_read", 0),
        progress_percent=progress.get("progress_percent", 0.0),
        created_at=goal.created_at,
    )
