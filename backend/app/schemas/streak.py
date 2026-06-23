"""Reading streak response schema."""

import datetime as dt

from pydantic import BaseModel, ConfigDict


class StreakResponse(BaseModel):
    """Current reading streak information."""

    current_streak: int
    longest_streak: int
    last_read_date: dt.date | None = None

    model_config = ConfigDict(from_attributes=True)
