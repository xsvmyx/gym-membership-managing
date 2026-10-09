# Gym Management System - Backend API

Lightweight, clean, and robust backend REST API for a local gym management application built with FastAPI, Supabase, and uv.

## Architecture

This application strictly implements the **Repository-Service-Router** architectural pattern with FastAPI Dependency Injection (`Depends`):

- **Routers (`app/routers/`)**: Handle HTTP requests/responses, route parameter validation, and delegate to Services. No business logic or direct DB access.
- **Services (`app/services/`)**: Implement core business logic (check-in eligibility, decrementing remaining sessions, deactivation/reactivation of subscriptions, unique phone validation).
- **Repositories (`app/repos/`)**: Data access layer communicating with Supabase PostgreSQL using the Service Role Key.
- **Dependencies (`app/dependencies.py`)**: Factory functions providing repositories and services injected via FastAPI `Depends()`.
- **Schemas (`app/schemas/`)**: Pydantic v2 data models (`*Create`, `*Update`, `*Response`).
- **Core (`app/core/`)**: Configuration settings loaded via `pydantic-settings` from `.env`.

---

## Directory Structure

```text
backend/
├── app/
│   ├── core/
│   │   └── settings.py          # Pydantic Settings (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, JWT_SECRET)
│   ├── db/
│   │   └── supabase.py          # Supabase Client initialization using Service Role Key
│   ├── repos/                   # Repositories (Database access)
│   │   ├── base_repo.py
│   │   ├── member_repo.py
│   │   ├── subscription_repo.py
│   │   └── session_repo.py
│   ├── schemas/                 # Pydantic Schemas (Request/Response validation)
│   │   ├── auth.py
│   │   ├── member.py
│   │   ├── subscription.py
│   │   └── session.py
│   ├── services/                # Business Logic Services
│   │   ├── auth_service.py
│   │   ├── member_service.py
│   │   ├── subscription_service.py
│   │   └── session_service.py
│   ├── routers/                 # FastAPI Routers / Endpoints
│   │   ├── auth.py
│   │   ├── members.py
│   │   ├── subscriptions.py
│   │   └── sessions.py
│   ├── dependencies.py          # FastAPI dependency injection setup
│   └── main.py                  # Entry point for the FastAPI application
├── tests/
│   └── test_api.py              # Pytest comprehensive test suite
├── .env                         # Local environment variables
├── pyproject.toml               # Project metadata & dependencies
└── main.py                      # Development runner
```

---

## Setup & Running

### 1. Requirements
- Python >= 3.12
- [`uv`](https://docs.astral.sh/uv/)

### 2. Environment Configuration
Ensure `.env` contains your Supabase credentials:
```env
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
JWT_SECRET=your_jwt_secret
```

### 3. Database Schema
Execute the SQL migration located at `supabase/migrations/20261007000000_gym_management_schema.sql` in your Supabase SQL Editor.

### 4. Run the Dev Server
From the `backend/` directory:
```bash
uv run python main.py
```
Or directly with Uvicorn:
```bash
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Interactive API documentation will be available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### 5. Run Tests
```bash
uv run pytest -v
```
