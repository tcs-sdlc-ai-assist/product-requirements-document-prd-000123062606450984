"""Reading goal request/response schemas."""

import datetime as dt

from pydantic import BaseModel, ConfigDict, Field


class GoalCreate(BaseModel):
    """Request body for creating a yearly reading goal."""

    year: int = Field(..., ge=2000)
    target_books: int = Field(..., ge=1)


class GoalUpdate(BaseModel):
    """Request body for updating a reading goal (partial)."""

    target_books: int | None = Field(default=None, ge=1)


class GoalResponse(BaseModel):
    """Reading goal representation returned by the API."""

    id: int
    year: int
    target_books: int
    books_read: int = 0
    progress_percent: float = 0.0
    created_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)
