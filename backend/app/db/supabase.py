"""Supabase client initialization using Service Role Key."""

from supabase import Client, create_client
from app.core.settings import Settings

_supabase_client: Client | None = None


def init_supabase_client(settings: Settings) -> Client:
    """Initialize or return the singleton Supabase client using the service role key."""
    global _supabase_client
    if _supabase_client is None:
        _supabase_client = create_client(
            supabase_url=settings.SUPABASE_URL,
            supabase_key=settings.SUPABASE_SERVICE_ROLE_KEY,
        )
    return _supabase_client


def get_supabase_client(settings: Settings) -> Client:
    """Dependency helper to get the initialized Supabase client."""
    return init_supabase_client(settings)
