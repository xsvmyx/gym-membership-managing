"""Member schemas."""

from __future__ import annotations
from datetime import date as dt_date, datetime as dt_datetime
from typing import List, Optional, Union
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field

from app.schemas.subscription import SubscriptionResponse
from app.schemas.session import SessionResponse


class MemberBase(BaseModel):
    """Base schema for gym member."""

    first_name: str = Field(..., min_length=1, max_length=100, description="Member's first name")
    last_name: str = Field(..., min_length=1, max_length=100, description="Member's last name")
    phone: str = Field(..., min_length=1, max_length=50, description="Unique phone number")
    birth_date: Optional[dt_date] = Field(default=None, description="Date of birth")


class MemberCreate(MemberBase):
    """Schema for creating a new member."""

    registration_date: Optional[dt_date] = Field(
        default=None,
        description="Registration date (defaults to current date if omitted)",
    )


class MemberUpdate(BaseModel):
    """Schema for updating member details."""

    first_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    phone: Optional[str] = Field(default=None, min_length=1, max_length=50)
    birth_date: Optional[dt_date] = None
    registration_date: Optional[dt_date] = None


class MemberResponse(MemberBase):
    """Schema for member response."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    registration_date: Union[dt_date, str]
    created_at: Optional[Union[dt_datetime, str]] = None


class MemberDetailResponse(MemberResponse):
    """Detailed member response including active subscriptions and session history."""

    active_subscriptions: List[SubscriptionResponse] = Field(
        default_factory=list,
        description="Currently active subscriptions for this member",
    )
    session_history: List[SessionResponse] = Field(
        default_factory=list,
        description="History of logged check-in sessions",
    )
