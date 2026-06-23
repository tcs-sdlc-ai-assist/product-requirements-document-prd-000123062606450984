"""Service for managing daily reading reminders backed by APScheduler."""

import logging

from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundError, ReminderError
from app.models.reminder import Reminder
from app.schemas.reminder import ReminderCreate, ReminderUpdate

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Module-level scheduler singleton
# ---------------------------------------------------------------------------
_scheduler: BackgroundScheduler | None = None
_JOB_ID = "daily_reading_reminder"


# ---------------------------------------------------------------------------
# Scheduler lifecycle
# ---------------------------------------------------------------------------

def start_scheduler(session_factory: object | None = None) -> None:
    """Start the background scheduler (idempotent).

    Parameters
    ----------
    session_factory:
        An ``async_sessionmaker`` kept for future use by the reminder callback.
        Currently the callback only logs, so this is stored but not consumed.
    """
    global _scheduler  # noqa: PLW0603
    if _scheduler is not None and _scheduler.running:
        logger.debug("Scheduler already running — skipping start.")
        return

    _scheduler = BackgroundScheduler()
    _scheduler.start()
    logger.info("Reminder scheduler started.")


def stop_scheduler() -> None:
    """Shut down the background scheduler gracefully."""
    global _scheduler  # noqa: PLW0603
    if _scheduler is not None and _scheduler.running:
        _scheduler.shutdown(wait=False)
        logger.info("Reminder scheduler stopped.")
    _scheduler = None


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _send_reminder() -> None:
    """Placeholder callback executed by the scheduler at the configured time."""
    logger.info("📚 Reading reminder: time to read!")


def _reschedule(time_str: str) -> None:
    """Remove any existing reminder job and schedule a new one at *time_str*.

    Parameters
    ----------
    time_str:
        Time in ``"HH:MM"`` format (24-hour).
    """
    if _scheduler is None:
        raise ReminderError("Scheduler is not running.")

    # Remove old job if present
    existing = _scheduler.get_job(_JOB_ID)
    if existing is not None:
        _scheduler.remove_job(_JOB_ID)

    hour, minute = time_str.split(":")
    _scheduler.add_job(
        _send_reminder,
        trigger="cron",
        hour=int(hour),
        minute=int(minute),
        id=_JOB_ID,
        replace_existing=True,
    )
    logger.info("Reminder rescheduled to %s.", time_str)


# ---------------------------------------------------------------------------
# Async CRUD
# ---------------------------------------------------------------------------

class ReminderScheduler:
    """CRUD for the singleton reminder record + APScheduler integration."""

    @staticmethod
    async def get_reminder(session: AsyncSession) -> Reminder | None:
        """Return the current reminder, or ``None`` if none exists."""
        stmt = select(Reminder)
        result = await session.execute(stmt)
        return result.scalars().first()

    @staticmethod
    async def set_reminder(
        session: AsyncSession,
        data: ReminderCreate,
    ) -> Reminder:
        """Create (or replace) the singleton reminder.

        If a reminder already exists it is updated in place; otherwise a new
        row is inserted.
        """
        existing = await ReminderScheduler.get_reminder(session)
        if existing is not None:
            existing.reminder_time = data.reminder_time
            existing.enabled = data.enabled
            await session.flush()
            if existing.enabled:
                _reschedule(existing.reminder_time)
            return existing

        reminder = Reminder(
            reminder_time=data.reminder_time,
            enabled=data.enabled,
        )
        session.add(reminder)
        await session.flush()

        if reminder.enabled:
            _reschedule(reminder.reminder_time)

        return reminder

    @staticmethod
    async def update_reminder(
        session: AsyncSession,
        reminder_id: int,
        data: ReminderUpdate,
    ) -> Reminder | None:
        """Update an existing reminder by id.

        Returns ``None`` when the reminder is not found.
        """
        stmt = select(Reminder).where(Reminder.id == reminder_id)
        result = await session.execute(stmt)
        reminder = result.scalars().first()
        if reminder is None:
            return None

        if data.reminder_time is not None:
            reminder.reminder_time = data.reminder_time
        if data.enabled is not None:
            reminder.enabled = data.enabled

        await session.flush()

        if reminder.enabled:
            _reschedule(reminder.reminder_time)

        return reminder
