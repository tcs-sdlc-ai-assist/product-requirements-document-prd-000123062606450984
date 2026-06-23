"""Reminder request/response schemas."""

import datetime as dt

from pydantic import BaseModel, ConfigDict, Field


class ReminderCreate(BaseModel):
    """Request body for creating a daily reading reminder."""

    reminder_time: str = Field(..., pattern=r"^\d{2}:\d{2}$")
    enabled: bool = True


class ReminderUpdate(BaseModel):
    """Request body for updating a reminder (partial)."""

    reminder_time: str | None = Field(default=None, pattern=r"^\d{2}:\d{2}$")
    enabled: bool | None = None


class ReminderResponse(BaseModel):
    """Reminder representation returned by the API."""

    id: int
    reminder_time: str
    enabled: bool
    created_at: dt.datetime | None = None

    model_config = ConfigDict(from_attributes=True)
