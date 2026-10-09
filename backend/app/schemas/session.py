"""Session schemas."""

from __future__ import annotations
from datetime import date as dt_date, datetime as dt_datetime, time as dt_time
from typing import Optional, Union
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field


class CheckInRequest(BaseModel):
    """Schema for processing a member check-in."""

    member_id: UUID = Field(..., description="ID of the member checking in")
    duration: int = Field(default=60, ge=1, le=1440, description="Duration in minutes (default 60)")
    date: Optional[dt_date] = Field(default=None, description="Check-in date (defaults to current date)")
    time: Optional[dt_time] = Field(default=None, description="Check-in time (defaults to current time)")


class SessionResponse(BaseModel):
    """Schema for returning session details."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    member_id: UUID
    subscription_id: Optional[UUID] = None
    date: Union[dt_date, str]
    time: Union[dt_time, str]
    duration: int
    created_at: Optional[Union[dt_datetime, str]] = None
