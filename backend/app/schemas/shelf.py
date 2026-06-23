"""Shelf request/response schemas."""

import datetime as dt

from pydantic import BaseModel, ConfigDict, Field


class ShelfCreate(BaseModel):
    """Request body for creating a new shelf."""

    name: str = Field(..., min_length=1, max_length=32)
    is_default: bool = False


class ShelfUpdate(BaseModel):
    """Request body for updating a shelf (partial)."""

    name: str | None = Field(default=None, min_length=1, max_length=32)


class ShelfResponse(BaseModel):
    """Shelf representation returned by the API."""

    id: int
    name: str
    is_default: bool
    book_count: int = 0
    created_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)
