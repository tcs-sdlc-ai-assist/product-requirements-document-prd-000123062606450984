"""Service for importing books from Goodreads CSV exports."""

import csv
import io
import logging

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import CSVImportError
from app.models.book import Book
from app.models.rating import Rating
from app.models.session import ReadingSession
from app.schemas.book import ImportResult

logger = logging.getLogger(__name__)

# Columns expected in a Goodreads CSV export
_REQUIRED_COLUMNS = {"Title", "Author"}
_OPTIONAL_COLUMNS = {"Date Read", "My Rating"}


class ImportService:
    """Handles Goodreads CSV import logic."""

    @staticmethod
    async def import_goodreads_csv(
        session: AsyncSession,
        file_content: bytes,
    ) -> ImportResult:
        """Parse a Goodreads CSV and persist books / sessions.

        Parameters
        ----------
        session:
            An active async database session.
        file_content:
            Raw bytes of the uploaded CSV file.

        Returns
        -------
        ImportResult
            Counts of imported, skipped rows and any per-row errors.
        """
        try:
            text = file_content.decode("utf-8")
        except UnicodeDecodeError as exc:
            raise CSVImportError("File is not valid UTF-8 text.") from exc

        reader = csv.DictReader(io.StringIO(text))
        if reader.fieldnames is None:
            raise CSVImportError("CSV file appears to be empty.")

        missing = _REQUIRED_COLUMNS - set(reader.fieldnames)
        if missing:
            raise CSVImportError(
                f"CSV is missing required columns: {', '.join(sorted(missing))}"
            )

        imported_count = 0
        skipped_count = 0
        errors: list[str] = []

        for row_num, row in enumerate(reader, start=2):  # header is row 1
            title = (row.get("Title") or "").strip()
            author = (row.get("Author") or "").strip()

            if not title or not author:
                skipped_count += 1
                errors.append(f"Row {row_num}: missing Title or Author.")
                continue

            try:
                book = await _get_or_create_book(session, title, author)

                # Optionally create a rating
                raw_rating = (row.get("My Rating") or "").strip()
                if raw_rating:
                    await _maybe_create_rating(session, book, raw_rating, row_num, errors)

                # Optionally create a reading session when Date Read is present
                raw_date = (row.get("Date Read") or "").strip()
                if raw_date:
                    await _maybe_create_session(session, book, raw_date, row_num, errors)

                imported_count += 1
            except Exception as exc:  # noqa: BLE001
                skipped_count += 1
                errors.append(f"Row {row_num}: {exc}")
                logger.warning("Import error at row %d: %s", row_num, exc)

        await session.flush()
        return ImportResult(
            imported_count=imported_count,
            skipped_count=skipped_count,
            errors=errors,
        )


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

async def _get_or_create_book(
    session: AsyncSession,
    title: str,
    author: str,
) -> Book:
    """Return an existing book matched by title+author, or create a new one."""
    stmt = select(Book).where(Book.title == title, Book.author == author)
    result = await session.execute(stmt)
    book = result.scalars().first()
    if book is not None:
        return book

    book = Book(title=title, author=author)
    session.add(book)
    await session.flush()
    return book


async def _maybe_create_rating(
    session: AsyncSession,
    book: Book,
    raw_rating: str,
    row_num: int,
    errors: list[str],
) -> None:
    """Create a rating for *book* if the value is valid and none exists yet."""
    try:
        value = int(raw_rating)
    except ValueError:
        errors.append(f"Row {row_num}: invalid rating '{raw_rating}'.")
        return

    if not 1 <= value <= 5:
        errors.append(f"Row {row_num}: rating {value} out of range 1-5.")
        return

    # Skip if a rating already exists for this book
    existing = await session.execute(
        select(Rating).where(Rating.book_id == book.id)
    )
    if existing.scalars().first() is not None:
        return

    session.add(Rating(book_id=book.id, rating=value))


async def _maybe_create_session(
    session: AsyncSession,
    book: Book,
    raw_date: str,
    row_num: int,
    errors: list[str],
) -> None:
    """Create a reading session for *book* if the date is parseable."""
    import datetime as dt

    parsed_date: dt.date | None = None
    for fmt in ("%Y/%m/%d", "%Y-%m-%d", "%m/%d/%Y", "%m-%d-%Y"):
        try:
            parsed_date = dt.datetime.strptime(raw_date, fmt).date()
            break
        except ValueError:
            continue

    if parsed_date is None:
        errors.append(f"Row {row_num}: unrecognised date format '{raw_date}'.")
        return

    session.add(
        ReadingSession(
            book_id=book.id,
            date=parsed_date,
            duration_minutes=0,
            pages_read=0,
        )
    )
