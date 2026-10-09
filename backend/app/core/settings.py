from functools import lru_cache
from typing import Optional
from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables and .env file."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    PROJECT_NAME: str = "Gym Management System"
    VERSION: str = "1.0.0"
    API_V1_STR: str = ""

    SUPABASE_URL: str = Field(
        ...,
        validation_alias=AliasChoices("SUPABASE_URL", "supabase_url"),
        description="Supabase API URL",
    )
    SUPABASE_SERVICE_ROLE_KEY: str = Field(
        ...,
        validation_alias=AliasChoices(
            "SUPABASE_SERVICE_ROLE_KEY",
            "supabase_service_role_key",
            "SUPABASE_SERVICE_KEY",
            "supabase_service_key",
        ),
        description="Supabase Service Role Key to bypass RLS in repositories",
    )
    SUPABASE_ANON_KEY: Optional[str] = Field(
        default=None,
        validation_alias=AliasChoices(
            "SUPABASE_ANON_KEY",
            "supabase_anon_key",
        ),
        description="Supabase Anon Key",
    )
    JWT_SECRET: str = Field(
        default="gym-management-jwt-secret-key-change-in-production",
        validation_alias=AliasChoices("JWT_SECRET", "jwt_secret"),
        description="JWT Secret for verifying Supabase tokens if needed",
    )


@lru_cache()
def get_settings() -> Settings:
    """Returns a cached Settings instance."""
    return Settings()
