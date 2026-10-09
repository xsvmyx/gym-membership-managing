"""Authentication schemas."""

from typing import Any, Optional
from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    """Schema for administrator login request."""

    email: EmailStr = Field(..., description="Administrator email address")
    password: str = Field(..., min_length=6, description="Administrator password")


class AdminUser(BaseModel):
    """Basic admin user profile."""

    id: str
    email: EmailStr
    role: Optional[str] = None


class TokenResponse(BaseModel):
    """Schema for authentication token response."""

    access_token: str = Field(..., description="JWT Bearer access token")
    token_type: str = Field(default="bearer", description="Token type")
    expires_in: Optional[int] = Field(default=None, description="Expiration time in seconds")
    user: Optional[dict[str, Any]] = Field(default=None, description="Authenticated user info")
