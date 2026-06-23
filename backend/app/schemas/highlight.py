"""Highlight request/response schemas."""

import datetime as dt

from pydantic import BaseModel, ConfigDict, Field


class HighlightCreate(BaseModel):
    """Request body for capturing a highlight or quote."""

    text: str = Field(..., min_length=1, max_length=5000)
    page: int | None = Field(default=None, ge=1)


class HighlightResponse(BaseModel):
    """Highlight representation returned by the API."""

    id: int
    book_id: int
    text: str
    page: int | None = None
    created_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)
