"""Reading reminder router."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.reminder import ReminderCreate, ReminderResponse, ReminderUpdate
from app.services.reminder_scheduler import ReminderScheduler

logger = logging.getLogger(__name__)

router = APIRouter(tags=["reminder"])


@router.get("", response_model=ReminderResponse)
async def get_reminder(
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ReminderResponse:
    """Return the current reading reminder. 404 if none exists."""
    reminder = await ReminderScheduler.get_reminder(db)
    if reminder is None:
        raise HTTPException(status_code=404, detail="No reminder configured.")
    return ReminderResponse(
        id=reminder.id,
        reminder_time=reminder.reminder_time,
        enabled=reminder.enabled,
        created_at=getattr(reminder, "created_at", None),
    )


@router.post("", response_model=ReminderResponse, status_code=201)
async def set_reminder(
    data: ReminderCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ReminderResponse:
    """Create or replace the singleton reading reminder."""
    reminder = await ReminderScheduler.set_reminder(db, data)
    return ReminderResponse(
        id=reminder.id,
        reminder_time=reminder.reminder_time,
        enabled=reminder.enabled,
        created_at=getattr(reminder, "created_at", None),
    )


@router.put("/{reminder_id}", response_model=ReminderResponse)
async def update_reminder(
    reminder_id: int,
    data: ReminderUpdate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ReminderResponse:
    """Update an existing reminder by id."""
    reminder = await ReminderScheduler.update_reminder(db, reminder_id, data)
    if reminder is None:
        raise HTTPException(status_code=404, detail="Reminder not found.")
    return ReminderResponse(
        id=reminder.id,
        reminder_time=reminder.reminder_time,
        enabled=reminder.enabled,
        created_at=getattr(reminder, "created_at", None),
    )
