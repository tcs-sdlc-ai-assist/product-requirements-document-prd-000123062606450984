"""Review request/response schemas."""

import datetime as dt

from pydantic import BaseModel, ConfigDict, Field


class ReviewCreate(BaseModel):
    """Request body for setting or updating a book's review."""

    review: str = Field(..., min_length=1, max_length=10000)


class ReviewResponse(BaseModel):
    """Review representation returned by the API."""

    id: int
    book_id: int
    review: str
    created_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)
