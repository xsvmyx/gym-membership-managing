"""Main FastAPI application entry point."""

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.settings import get_settings
from app.dependencies import http_bearer
from app.routers import (
    auth_router,
    members_router,
    sessions_router,
    subscriptions_router,
)

settings = get_settings()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Gym Management System Backend REST API with Supabase and Repository-Service-Router architecture.",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    dependencies=[Depends(http_bearer)],
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(members_router, prefix="/members", tags=["Members"])
app.include_router(subscriptions_router, prefix="/subscriptions", tags=["Subscriptions"])
app.include_router(sessions_router, prefix="/sessions", tags=["Sessions"])


@app.get("/", tags=["Health"])
def root():
    """Root health check endpoint."""
    return {
        "status": "healthy",
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health_check():
    """Health status check."""
    return {"status": "ok"}
