"""Reading session request/response schemas."""

import datetime as dt

from pydantic import BaseModel, ConfigDict, Field


class SessionCreate(BaseModel):
    """Request body for logging a reading session."""

    date: dt.date
    duration_minutes: int = Field(..., ge=1)
    pages_read: int = Field(..., ge=1)
    notes: str | None = Field(default=None, max_length=2000)


class SessionResponse(BaseModel):
    """Reading session representation returned by the API."""

    id: int
    book_id: int
    date: dt.date
    duration_minutes: int
    pages_read: int
    notes: str | None = None
    created_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)
