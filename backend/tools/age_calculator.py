"""Age Calculator — pure Python datetime math."""

from calendar import monthrange
from datetime import date
from typing import Optional

from pydantic import BaseModel, field_validator, model_validator


class AgeRequest(BaseModel):
    birth_date: str  # YYYY-MM-DD format expected
    as_of: Optional[date] = None  # the user's own date; the server may be in another time zone

    @field_validator('birth_date')
    @classmethod
    def validate_date(cls, v):
        try:
            date.fromisoformat(v)
            return v
        except ValueError:
            raise ValueError('Invalid date format. Expected YYYY-MM-DD')

    @model_validator(mode='after')
    def not_in_future(self):
        if date.fromisoformat(self.birth_date) > (self.as_of or date.today()):
            raise ValueError('Birth date cannot be in the future')
        return self

class AgeResponse(BaseModel):
    years: int
    months: int
    days: int
    total_days: int

def _add_months(d: date, n: int) -> date:
    year, month = divmod(d.year * 12 + d.month - 1 + n, 12)
    return date(year, month + 1, min(d.day, monthrange(year, month + 1)[1]))

def calculate_age(request: AgeRequest) -> AgeResponse:
    """Calculate exact age in years, months, and days."""
    birth_date = date.fromisoformat(request.birth_date)
    today = request.as_of or date.today()
    
    total_days = (today - birth_date).days
    
    # Count whole months, then the days since the last monthly anniversary. In a
    # shorter month that anniversary is the month's last day (31 Jan -> 28 Feb).
    total_months = (today.year - birth_date.year) * 12 + today.month - birth_date.month
    if _add_months(birth_date, total_months) > today:
        total_months -= 1
    years, months = divmod(total_months, 12)
    days = (today - _add_months(birth_date, total_months)).days

    return AgeResponse(
        years=years,
        months=months,
        days=days,
        total_days=total_days
    )

