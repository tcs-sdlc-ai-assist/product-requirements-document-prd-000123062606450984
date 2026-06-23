"""Tag request/response schemas."""

import datetime as dt

from pydantic import BaseModel, ConfigDict, Field


class TagCreate(BaseModel):
    """Request body for creating a new tag."""

    name: str = Field(..., min_length=1, max_length=32)


class TagResponse(BaseModel):
    """Tag representation returned by the API."""

    id: int
    name: str
    book_count: int = 0
    created_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)
