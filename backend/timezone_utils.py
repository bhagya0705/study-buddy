"""
Central place for timezone handling. This project stores and compares
all datetimes in IST (Indian Standard Time) instead of UTC, since this
is a single-timezone project for now.

If this app ever supports users in multiple timezones, this is the
file you'd change to go back to UTC-based storage + per-user display conversion.
"""

from datetime import datetime, timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30))


def now_ist() -> datetime:
    """Returns the current time as a timezone-aware IST datetime."""
    return datetime.now(IST)
