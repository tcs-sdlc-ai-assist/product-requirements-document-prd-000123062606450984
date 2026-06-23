"""Service for searching books via external APIs (Open Library, Google Books)."""

import logging
import time
from typing import Any

import httpx

from app.schemas.book import BookSearchResult

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Simple in-memory cache with TTL (seconds)
# ---------------------------------------------------------------------------
_CACHE_TTL: int = 300  # 5 minutes
_cache: dict[str, tuple[float, list[BookSearchResult]]] = {}


def _cache_get(key: str) -> list[BookSearchResult] | None:
    entry = _cache.get(key)
    if entry is None:
        return None
    ts, results = entry
    if time.monotonic() - ts > _CACHE_TTL:
        _cache.pop(key, None)
        return None
    return results


def _cache_set(key: str, results: list[BookSearchResult]) -> None:
    _cache[key] = (time.monotonic(), results)


# ---------------------------------------------------------------------------
# External API helpers
# ---------------------------------------------------------------------------

_TIMEOUT = httpx.Timeout(5.0, connect=5.0)


async def _search_open_library(query: str) -> list[BookSearchResult]:
    """Search Open Library and return normalised results."""
    results: list[BookSearchResult] = []
    try:
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.get(
                "https://openlibrary.org/search.json",
                params={"q": query, "limit": 10},
            )
            resp.raise_for_status()
            data: dict[str, Any] = resp.json()

        for doc in data.get("docs", [])[:10]:
            title = doc.get("title", "")
            authors = doc.get("author_name", [])
            author = authors[0] if authors else "Unknown"
            isbn_list = doc.get("isbn", [])
            isbn = isbn_list[0] if isbn_list else None
            cover_id = doc.get("cover_i")
            cover_url = (
                f"https://covers.openlibrary.org/b/id/{cover_id}-M.jpg"
                if cover_id
                else None
            )
            pages = doc.get("number_of_pages_median")

            results.append(
                BookSearchResult(
                    title=title,
                    author=author,
                    isbn=isbn,
                    cover_url=cover_url,
                    total_pages=pages,
                    source="openlibrary",
                )
            )
    except httpx.HTTPError as exc:
        logger.warning("Open Library search failed: %s", exc)
    except Exception as exc:  # noqa: BLE001
        logger.error("Unexpected error during Open Library search: %s", exc)

    return results


async def _search_google_books(query: str) -> list[BookSearchResult]:
    """Search Google Books and return normalised results."""
    results: list[BookSearchResult] = []
    try:
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.get(
                "https://www.googleapis.com/books/v1/volumes",
                params={"q": query, "maxResults": 10},
            )
            resp.raise_for_status()
            data: dict[str, Any] = resp.json()

        for item in data.get("items", [])[:10]:
            info: dict[str, Any] = item.get("volumeInfo", {})
            title = info.get("title", "")
            authors = info.get("authors", [])
            author = authors[0] if authors else "Unknown"

            identifiers = info.get("industryIdentifiers", [])
            isbn: str | None = None
            for ident in identifiers:
                if ident.get("type") in ("ISBN_13", "ISBN_10"):
                    isbn = ident.get("identifier")
                    break

            images = info.get("imageLinks", {})
            cover_url = images.get("thumbnail")
            pages = info.get("pageCount")

            results.append(
                BookSearchResult(
                    title=title,
                    author=author,
                    isbn=isbn,
                    cover_url=cover_url,
                    total_pages=pages,
                    source="google",
                )
            )
    except httpx.HTTPError as exc:
        logger.warning("Google Books search failed: %s", exc)
    except Exception as exc:  # noqa: BLE001
        logger.error("Unexpected error during Google Books search: %s", exc)

    return results


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

class BookSearchService:
    """Aggregates results from multiple external book-search APIs."""

    @staticmethod
    async def search_external(query: str) -> list[BookSearchResult]:
        """Search Open Library and Google Books, merge and deduplicate by ISBN.

        Parameters
        ----------
        query:
            Free-text search string.

        Returns
        -------
        list[BookSearchResult]
            Merged, deduplicated results (Open Library results first).
        """
        cache_key = query.strip().lower()
        cached = _cache_get(cache_key)
        if cached is not None:
            return cached

        ol_results = await _search_open_library(query)
        gb_results = await _search_google_books(query)

        # Deduplicate by ISBN — keep the first occurrence (Open Library wins)
        seen_isbns: set[str] = set()
        merged: list[BookSearchResult] = []

        for result in ol_results + gb_results:
            if result.isbn and result.isbn in seen_isbns:
                continue
            if result.isbn:
                seen_isbns.add(result.isbn)
            merged.append(result)

        _cache_set(cache_key, merged)
        return merged
