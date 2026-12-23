from datetime import datetime, timezone

def now_utc_naive() -> datetime:
    """Return current UTC time as naive datetime for SQLite compatibility."""
    return datetime.now(timezone.utc).replace(tzinfo=None)

def to_naive(dt: datetime) -> datetime:
    """Ensure datetime is offset-naive in UTC."""
    if dt is None:
        return None
    if dt.tzinfo is not None:
        return dt.astimezone(timezone.utc).replace(tzinfo=None)
    return dt

def is_overdue(due_date: datetime, status: str) -> bool:
    if not due_date or status == "Completed":
        return False
    return to_naive(due_date) < now_utc_naive()
