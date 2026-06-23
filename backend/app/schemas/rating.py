"""Rating request/response schemas."""

import datetime as dt

from pydantic import BaseModel, ConfigDict, Field


class RatingCreate(BaseModel):
    """Request body for setting or updating a book's rating."""

    rating: int = Field(..., ge=1, le=5)


class RatingResponse(BaseModel):
    """Rating representation returned by the API."""

    id: int
    book_id: int
    rating: int
    created_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)
