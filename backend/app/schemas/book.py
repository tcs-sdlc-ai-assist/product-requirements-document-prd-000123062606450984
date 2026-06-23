"""Book request/response schemas."""

import datetime as dt
from typing import TYPE_CHECKING

from pydantic import BaseModel, ConfigDict, Field

if TYPE_CHECKING:
    from app.schemas.shelf import ShelfResponse
    from app.schemas.tag import TagResponse


class BookCreate(BaseModel):
    """Request body for manually adding a book."""

    title: str = Field(..., min_length=1, max_length=500)
    author: str = Field(..., min_length=1, max_length=500)
    isbn: str | None = Field(default=None, max_length=20)
    cover_url: str | None = None
    total_pages: int | None = Field(default=None, ge=1)


class BookUpdate(BaseModel):
    """Request body for updating a book (partial — all fields optional)."""

    title: str | None = Field(default=None, min_length=1, max_length=500)
    author: str | None = Field(default=None, min_length=1, max_length=500)
    isbn: str | None = Field(default=None, max_length=20)
    cover_url: str | None = None
    total_pages: int | None = Field(default=None, ge=1)


class BookResponse(BaseModel):
    """Full book representation returned by the API."""

    id: int
    title: str
    author: str
    isbn: str | None = None
    cover_url: str | None = None
    total_pages: int | None = None
    current_page: int = 0
    progress_percent: int = 0
    shelves: list["ShelfResponse"] = Field(default_factory=list)
    tags: list["TagResponse"] = Field(default_factory=list)
    rating: int | None = None
    created_at: dt.datetime
    updated_at: dt.datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class BookShelfAssign(BaseModel):
    """Request body for assigning shelves to a book."""

    shelf_ids: list[int] = Field(..., min_length=1)


class BookShelfAssignResponse(BaseModel):
    """Response after assigning shelves to a book."""

    book_id: int
    shelf_ids: list[int]


class BookTagAssign(BaseModel):
    """Request body for assigning tags to a book."""

    tag_ids: list[int] = Field(..., min_length=1)


class BookTagAssignResponse(BaseModel):
    """Response after assigning tags to a book."""

    book_id: int
    tag_ids: list[int]


class ImportResult(BaseModel):
    """Response from a Goodreads CSV import."""

    imported_count: int
    skipped_count: int
    errors: list[str] = Field(default_factory=list)


class BookSearchResult(BaseModel):
    """A single result from an external book search."""

    title: str
    author: str
    isbn: str | None = None
    cover_url: str | None = None
    total_pages: int | None = None
    source: str


class BookSearchResponse(BaseModel):
    """Wrapper for external book search results."""

    results: list[BookSearchResult] = Field(default_factory=list)


class ProgressUpdate(BaseModel):
    """Request body for updating reading progress."""

    current_page: int | None = Field(default=None, ge=0)
    progress_percent: int | None = Field(default=None, ge=0, le=100)


class ProgressResponse(BaseModel):
    """Response after updating reading progress."""

    book_id: int
    current_page: int | None = None
    progress_percent: int | None = None
    updated_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)


# Rebuild forward references so Pydantic resolves the string annotations
# for ShelfResponse and TagResponse at import time of __init__.py.
def _rebuild_book_models() -> None:
    """Resolve forward references after all schema modules are imported."""
    from app.schemas.shelf import ShelfResponse  # noqa: F811
    from app.schemas.tag import TagResponse  # noqa: F811

    BookResponse.model_rebuild()
