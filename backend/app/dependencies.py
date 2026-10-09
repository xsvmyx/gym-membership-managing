"""FastAPI dependency injection factories."""

from typing import Any, Dict, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from supabase import Client

from app.core.settings import Settings, get_settings
from app.db.supabase import init_supabase_client
from app.repos.member_repo import MemberRepository
from app.repos.session_repo import SessionRepository
from app.repos.subscription_repo import SubscriptionRepository
from app.services.auth_service import AuthService
from app.services.member_service import MemberService
from app.services.session_service import SessionService
from app.services.subscription_service import SubscriptionService

# HTTPBearer Security Scheme for OpenAPI / Swagger UI
http_bearer = HTTPBearer(
    auto_error=False,
    description="JWT Bearer token obtenu via POST /auth/login",
)
security = http_bearer


def get_client(settings: Settings = Depends(get_settings)) -> Client:
    """Provides an initialized Supabase client using the service role key."""
    return init_supabase_client(settings)


def get_current_admin(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(http_bearer),
    client: Client = Depends(get_client),
) -> Optional[Dict[str, Any]]:
    """
    Validate the Bearer token with Supabase Auth.
    If no token is provided, returns None (optional auth).
    If an invalid token is provided, raises 401 Unauthorized.
    """
    if not credentials or not credentials.credentials:
        return None

    token = credentials.credentials
    try:
        user_response = client.auth.get_user(token)
        if not user_response or not user_response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token invalide ou expiré.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return {
            "id": str(user_response.user.id),
            "email": user_response.user.email,
            "role": getattr(user_response.user, "role", "authenticated"),
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Échec de la validation du token.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc


# --- Repositories ---


def get_member_repository(client: Client = Depends(get_client)) -> MemberRepository:
    """Provides a MemberRepository instance."""
    return MemberRepository(client=client)


def get_subscription_repository(
    client: Client = Depends(get_client),
) -> SubscriptionRepository:
    """Provides a SubscriptionRepository instance."""
    return SubscriptionRepository(client=client)


def get_session_repository(client: Client = Depends(get_client)) -> SessionRepository:
    """Provides a SessionRepository instance."""
    return SessionRepository(client=client)


# --- Services ---


def get_auth_service(client: Client = Depends(get_client)) -> AuthService:
    """Provides an AuthService instance."""
    return AuthService(client=client)


def get_member_service(
    member_repo: MemberRepository = Depends(get_member_repository),
    subscription_repo: SubscriptionRepository = Depends(get_subscription_repository),
    session_repo: SessionRepository = Depends(get_session_repository),
) -> MemberService:
    """Provides a MemberService instance."""
    return MemberService(
        member_repo=member_repo,
        subscription_repo=subscription_repo,
        session_repo=session_repo,
    )


def get_subscription_service(
    subscription_repo: SubscriptionRepository = Depends(get_subscription_repository),
    member_repo: MemberRepository = Depends(get_member_repository),
) -> SubscriptionService:
    """Provides a SubscriptionService instance."""
    return SubscriptionService(
        subscription_repo=subscription_repo,
        member_repo=member_repo,
    )


def get_session_service(
    session_repo: SessionRepository = Depends(get_session_repository),
    subscription_repo: SubscriptionRepository = Depends(get_subscription_repository),
    member_repo: MemberRepository = Depends(get_member_repository),
) -> SessionService:
    """Provides a SessionService instance."""
    return SessionService(
        session_repo=session_repo,
        subscription_repo=subscription_repo,
        member_repo=member_repo,
    )
