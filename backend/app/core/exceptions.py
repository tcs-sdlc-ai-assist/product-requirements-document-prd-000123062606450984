"""Custom application exceptions."""


class CSVImportError(Exception):
    """Raised when a Goodreads CSV import encounters an unrecoverable error."""


class GoalValidationError(Exception):
    """Raised when a reading-goal operation violates a business rule."""


class ReminderError(Exception):
    """Raised when a reminder operation fails."""


class StatsError(Exception):
    """Raised when statistics computation or caching fails."""


class NotFoundError(Exception):
    """Raised when a requested resource does not exist."""


class DuplicateError(Exception):
    """Raised when a create operation would violate a uniqueness constraint."""
