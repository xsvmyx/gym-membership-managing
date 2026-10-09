"""Subscription schemas."""

from __future__ import annotations
from datetime import date as dt_date, datetime as dt_datetime
from typing import Optional, Union
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field, model_validator


class SubscriptionBase(BaseModel):
    """Base schema for subscription data."""

    plan_type: str = Field(..., min_length=1, max_length=100, description="Plan type, e.g., '10-Session Pass'")
    total_sessions: Optional[int] = Field(default=None, ge=1, description="Total sessions allowed (null for unlimited)")
    remaining_sessions: Optional[int] = Field(default=None, ge=0, description="Remaining sessions available")
    is_active: bool = Field(default=True, description="Whether the subscription is currently active")


class SubscriptionCreate(BaseModel):
    """Schema for creating a subscription."""

    member_id: UUID = Field(..., description="ID of the member")
    plan_type: str = Field(..., min_length=1, max_length=100, description="Plan type description")
    total_sessions: Optional[int] = Field(default=None, ge=1, description="Total sessions, null if unlimited")
    remaining_sessions: Optional[int] = Field(default=None, ge=0, description="Remaining sessions")
    purchase_date: Optional[Union[dt_datetime, dt_date]] = Field(default=None, description="Date or timestamp of purchase")
    is_active: bool = Field(default=True, description="Active status")

    @model_validator(mode="after")
    def populate_remaining_sessions(self) -> SubscriptionCreate:
        """If remaining_sessions is not specified, default to total_sessions if available."""
        if self.remaining_sessions is None:
            if self.total_sessions is not None:
                self.remaining_sessions = self.total_sessions
            else:
                self.remaining_sessions = 0
        return self


class SubscriptionUpdate(BaseModel):
    """Schema for updating a subscription."""

    plan_type: Optional[str] = Field(default=None, min_length=1, max_length=100)
    total_sessions: Optional[int] = Field(default=None, ge=1)
    remaining_sessions: Optional[int] = Field(default=None, ge=0)
    is_active: Optional[bool] = None


class SubscriptionResponse(BaseModel):
    """Schema for returning subscription details."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    member_id: UUID
    plan_type: str
    total_sessions: Optional[int] = None
    remaining_sessions: int
    purchase_date: Union[dt_datetime, dt_date, str]
    is_active: bool
    created_at: Optional[Union[dt_datetime, str]] = None
