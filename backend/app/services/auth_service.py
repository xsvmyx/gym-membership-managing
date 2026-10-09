"""Authentication business logic service."""

import logging
from typing import Any, Dict
from fastapi import HTTPException, status
from supabase import Client

from app.schemas.auth import LoginRequest, TokenResponse

logger = logging.getLogger(__name__)


class AuthService:
    """Service handling administrator authentication via Supabase Auth."""

    def __init__(self, client: Client) -> None:
        self.client: Client = client

    def login(self, credentials: LoginRequest) -> TokenResponse:
        """
        Authenticate the gym administrator using Supabase Auth with email and password.
        Returns a JWT access token.
        """
        try:
            auth_response = self.client.auth.sign_in_with_password(
                {
                    "email": credentials.email,
                    "password": credentials.password,
                }
            )
        except Exception as exc:
            logger.warning("Supabase auth failed: %s", exc)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
                headers={"WWW-Authenticate": "Bearer"},
            ) from exc

        if not auth_response.session or not auth_response.session.access_token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Authentication failed. No active session returned.",
                headers={"WWW-Authenticate": "Bearer"},
            )

        user_info: Dict[str, Any] = {}
        if auth_response.user:
            user_info = {
                "id": str(auth_response.user.id),
                "email": auth_response.user.email,
                "role": auth_response.user.role,
            }

        return TokenResponse(
            access_token=auth_response.session.access_token,
            token_type="bearer",
            expires_in=auth_response.session.expires_in,
            user=user_info,
        )
