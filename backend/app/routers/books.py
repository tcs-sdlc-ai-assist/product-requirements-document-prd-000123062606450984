"""Books router — CRUD plus sub-resource endpoints for sessions, highlights, ratings, and reviews."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import CSVImportError, NotFoundError
from app.repositories import (
    book as book_repo,
    highlight as highlight_repo,
    rating as rating_repo,
    review as review_repo,
    session as session_repo,
    shelf as shelf_repo,
    tag as tag_repo,
)
from app.schemas.book import (
    BookCreate,
    BookResponse,
    BookSearchResult,
    BookShelfAssign,
    BookTagAssign,
    BookUpdate,
    ImportResult,
)
from app.schemas.common import PaginatedResponse
from app.schemas.highlight import HighlightCreate, HighlightResponse
from app.schemas.rating import RatingCreate, RatingResponse
from app.schemas.review import ReviewCreate, ReviewResponse
from app.schemas.session import SessionCreate, SessionResponse
from app.services.book_search_service import BookSearchService
from app.services.import_service import ImportService
from app.services.streak_tracker import StreakTracker

router = APIRouter(tags=["books"])

DbSession = Annotated[AsyncSession, Depends(get_db)]

# ---------------------------------------------------------------------------
# BOOK CRUD
# ---------------------------------------------------------------------------


@router.get("", response_model=PaginatedResponse[BookResponse])
async def list_books(
    db: DbSession,
    search: str | None = Query(default=None),
    shelf_id: int | None = Query(default=None),
    tag_id: int | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> PaginatedResponse[BookResponse]:
    """List / search books with optional filters."""
    return await book_repo.search(
        db,
        search=search,
        shelf_id=shelf_id,
        tag_id=tag_id,
        page=page,
        page_size=page_size,
    )


@router.post("", response_model=BookResponse, status_code=201)
async def create_book(
    data: BookCreate,
    db: DbSession,
) -> BookResponse:
    """Create a new book."""
    return await book_repo.create(db, data)


@router.get("/search", response_model=list[BookSearchResult])
async def search_external(
    q: str = Query(..., min_length=1),
) -> list[BookSearchResult]:
    """Search external sources (e.g. Google Books / Open Library)."""
    return await BookSearchService.search_external(q)


@router.post("/import", response_model=ImportResult)
async def import_csv(
    file: UploadFile,
    db: DbSession,
) -> ImportResult:
    """Import books from a Goodreads CSV export."""
    try:
        contents = await file.read()
        return await ImportService.import_goodreads_csv(db, contents)
    except CSVImportError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/{book_id}", response_model=BookResponse)
async def get_book(
    book_id: int,
    db: DbSession,
) -> BookResponse:
    """Get a single book by ID."""
    try:
        return await book_repo.get_by_id(db, book_id)
    except NotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.put("/{book_id}", response_model=BookResponse)
async def update_book(
    book_id: int,
    data: BookUpdate,
    db: DbSession,
) -> BookResponse:
    """Update a book."""
    try:
        return await book_repo.update(db, book_id, data)
    except NotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.delete("/{book_id}", status_code=204, response_class=Response)
async def delete_book(
    book_id: int,
    db: DbSession,
) -> Response:
    """Delete a book."""
    try:
        await book_repo.delete(db, book_id)
    except NotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return Response(status_code=204)


# ---------------------------------------------------------------------------
# SHELF / TAG ASSIGNMENT
# ---------------------------------------------------------------------------


@router.post("/{book_id}/shelves", response_model=BookResponse)
async def assign_shelves(
    book_id: int,
    data: BookShelfAssign,
    db: DbSession,
) -> BookResponse:
    """Assign shelves to a book (replaces current set)."""
    try:
        await shelf_repo.assign_book(db, book_id, data.shelf_ids)
        return await book_repo.get_by_id(db, book_id)
    except NotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/{book_id}/tags", response_model=BookResponse)
async def assign_tags(
    book_id: int,
    data: BookTagAssign,
    db: DbSession,
) -> BookResponse:
    """Assign tags to a book (replaces current set)."""
    try:
        await tag_repo.assign_book(db, book_id, data.tag_ids)
        return await book_repo.get_by_id(db, book_id)
    except NotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


# ---------------------------------------------------------------------------
# SESSIONS
# ---------------------------------------------------------------------------


@router.post("/{book_id}/sessions", response_model=SessionResponse, status_code=201)
async def create_session(
    book_id: int,
    data: SessionCreate,
    db: DbSession,
) -> SessionResponse:
    """Log a reading session for a book."""
    try:
        result = await session_repo.create(db, book_id, data)
        await StreakTracker.update_streak(db, data.date)
        return result
    except NotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/{book_id}/sessions", response_model=PaginatedResponse[SessionResponse])
async def list_sessions(
    book_id: int,
    db: DbSession,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> PaginatedResponse[SessionResponse]:
    """List reading sessions for a book."""
    return await session_repo.get_by_book(db, book_id, page=page, page_size=page_size)


# ---------------------------------------------------------------------------
# HIGHLIGHTS
# ---------------------------------------------------------------------------


@router.post("/{book_id}/highlights", response_model=HighlightResponse, status_code=201)
async def create_highlight(
    book_id: int,
    data: HighlightCreate,
    db: DbSession,
) -> HighlightResponse:
    """Create a highlight for a book."""
    try:
        return await highlight_repo.create(db, book_id, data)
    except NotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/{book_id}/highlights", response_model=PaginatedResponse[HighlightResponse])
async def list_highlights(
    book_id: int,
    db: DbSession,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
) -> PaginatedResponse[HighlightResponse]:
    """List highlights for a book (paginated)."""
    all_highlights = await highlight_repo.get_by_book(db, book_id)
    total = len(all_highlights)
    start = (page - 1) * page_size
    items = all_highlights[start : start + page_size]
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size)


# ---------------------------------------------------------------------------
# RATING
# ---------------------------------------------------------------------------


@router.post("/{book_id}/rating", response_model=RatingResponse)
async def upsert_rating(
    book_id: int,
    data: RatingCreate,
    db: DbSession,
) -> RatingResponse:
    """Create or update the rating for a book."""
    try:
        return await rating_repo.set_rating(db, book_id, data)
    except NotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/{book_id}/rating", response_model=RatingResponse)
async def get_rating(
    book_id: int,
    db: DbSession,
) -> RatingResponse:
    """Get the rating for a book."""
    result = await rating_repo.get_by_book(db, book_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Rating not found")
    return result


# ---------------------------------------------------------------------------
# REVIEW
# ---------------------------------------------------------------------------


@router.post("/{book_id}/review", response_model=ReviewResponse)
async def upsert_review(
    book_id: int,
    data: ReviewCreate,
    db: DbSession,
) -> ReviewResponse:
    """Create or update the review for a book."""
    try:
        return await review_repo.set_review(db, book_id, data)
    except NotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/{book_id}/review", response_model=ReviewResponse)
async def get_review(
    book_id: int,
    db: DbSession,
) -> ReviewResponse:
    """Get the review for a book."""
    result = await review_repo.get_by_book(db, book_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Review not found")
    return result
