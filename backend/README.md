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

---

## API Endpoints

All endpoints accept and return JSON unless otherwise stated. Authentication is handled via Bearer JWT token (`Authorization: Bearer <token>`).

### Summary Table

| Category | Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/` | API status and root metadata | `200 OK` |
| **Health** | `GET` | `/health` | Simple health check probe | `200 OK` |
| **Auth** | `POST` | `/auth/login` | Administrator login (returns JWT Bearer token) | `200 OK` |
| **Members** | `POST` | `/members` | Register a new gym member | `201 Created` |
| **Members** | `GET` | `/members` | List members (with optional `search` query) | `200 OK` |
| **Members** | `GET` | `/members/{id}` | Get member details, active subscriptions & sessions | `200 OK` |
| **Members** | `PUT` | `/members/{id}` | Update member profile | `200 OK` |
| **Members** | `DELETE` | `/members/{id}` | Delete member and associated records | `204 No Content` |
| **Subscriptions** | `POST` | `/subscriptions` | Assign a new subscription to a member | `201 Created` |
| **Subscriptions** | `GET` | `/subscriptions` | List all subscriptions across members | `200 OK` |
| **Subscriptions** | `GET` | `/subscriptions/member/{member_id}` | List all subscriptions for a member | `200 OK` |

| **Subscriptions** | `PUT` | `/subscriptions/{id}` | Update subscription (plan, sessions, status) | `200 OK` |
| **Subscriptions** | `DELETE` | `/subscriptions/{id}` | Delete / cancel a subscription | `204 No Content` |
| **Sessions** | `POST` | `/sessions/check-in` | Record member check-in & decrement sessions | `201 Created` |
| **Sessions** | `GET` | `/sessions` | List sessions (filter by `member_id`, date range) | `200 OK` |
| **Sessions** | `DELETE` | `/sessions/{id}` | Revert / delete session & refund remaining session | `204 No Content` |

---

### Endpoints Detail

#### 1. Health & Status

- **`GET /`**
  - **Summary**: Root health check & API metadata.
  - **Response (`200 OK`)**:
    ```json
    {
      "status": "healthy",
      "app": "Gym Management API",
      "version": "1.0.0",
      "docs": "/docs"
    }
    ```

- **`GET /health`**
  - **Summary**: Simple health check for orchestration/monitoring.
  - **Response (`200 OK`)**:
    ```json
    {
      "status": "ok"
    }
    ```

---

#### 2. Authentication (`/auth`)

- **`POST /auth/login`**
  - **Summary**: Authenticate administrator via Supabase Auth.
  - **Request Body**:
    ```json
    {
      "email": "admin@example.com",
      "password": "your_password"
    }
    ```
  - **Response (`200 OK`)**:
    ```json
    {
      "access_token": "eyJhbGciOi...",
      "token_type": "bearer",
      "expires_in": 3600,
      "user": {
        "id": "uuid",
        "email": "admin@example.com"
      }
    }
    ```

---

#### 3. Members (`/members`)

- **`POST /members`**
  - **Summary**: Create a new member.
  - **Request Body**:
    ```json
    {
      "first_name": "Jean",
      "last_name": "Dupont",
      "phone": "+33612345678",
      "birth_date": "1990-05-15",
      "registration_date": "2026-10-09"
    }
    ```
    *Note: `phone` must be unique. `birth_date` and `registration_date` are optional (defaults to current date).*
  - **Response (`201 Created`)**: Returns created `MemberResponse`.

- **`GET /members`**
  - **Summary**: List all members with optional search filtering.
  - **Query Parameters**:
    - `search` *(optional, string)*: Filter by first name, last name, or phone number.
  - **Response (`200 OK`)**: `List[MemberResponse]`

- **`GET /members/{id}`**
  - **Summary**: Retrieve a member by UUID with full details, active subscriptions, and check-in history.
  - **Path Parameters**:
    - `id` *(UUID)*: Member unique identifier.
  - **Response (`200 OK`)**: `MemberDetailResponse` (contains `active_subscriptions` and `session_history`).

- **`PUT /members/{id}`**
  - **Summary**: Update an existing member.
  - **Path Parameters**:
    - `id` *(UUID)*: Member unique identifier.
  - **Request Body**: Partial or full member fields (`first_name`, `last_name`, `phone`, `birth_date`, `registration_date`).
  - **Response (`200 OK`)**: Updated `MemberResponse`.

- **`DELETE /members/{id}`**
  - **Summary**: Delete a member from the system.
  - **Path Parameters**:
    - `id` *(UUID)*: Member unique identifier.
  - **Response (`204 No Content`)**.

---

#### 4. Subscriptions (`/subscriptions`)

- **`POST /subscriptions`**
  - **Summary**: Create and assign a subscription or pass to a member.
  - **Request Body**:
    ```json
    {
      "member_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "plan_type": "Pass 10 Séances",
      "total_sessions": 10,
      "remaining_sessions": 10,
      "purchase_date": "2026-10-09T10:00:00",
      "is_active": true
    }
    ```
    *Note: If `remaining_sessions` is omitted, it automatically defaults to `total_sessions`.*
  - **Response (`201 Created`)**: `SubscriptionResponse`.

- **`GET /subscriptions/member/{member_id}`**
  - **Summary**: Get all subscriptions assigned to a member.
  - **Path Parameters**:
    - `member_id` *(UUID)*: Member unique identifier.
  - **Response (`200 OK`)**: `List[SubscriptionResponse]`.

- **`PUT /subscriptions/{id}`**
  - **Summary**: Update subscription details.
  - **Path Parameters**:
    - `id` *(UUID)*: Subscription unique identifier.
  - **Request Body**:
    ```json
    {
      "plan_type": "Abonnement Mensuel Illimité",
      "total_sessions": null,
      "remaining_sessions": 0,
      "is_active": true
    }
    ```
  - **Response (`200 OK`)**: `SubscriptionResponse`.

- **`DELETE /subscriptions/{id}`**
  - **Summary**: Delete or cancel a subscription.
  - **Path Parameters**:
    - `id` *(UUID)*: Subscription unique identifier.
  - **Response (`204 No Content`)**.

---

#### 5. Sessions & Check-In (`/sessions`)

- **`POST /sessions/check-in`**
  - **Summary**: Process a member check-in.
  - **Business Rules**: Verifies an active subscription with available sessions, creates a session log entry, decrements `remaining_sessions`, and automatically marks the subscription as inactive if remaining sessions reach 0.
  - **Request Body**:
    ```json
    {
      "member_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "duration": 60,
      "date": "2026-10-09",
      "time": "14:30:00"
    }
    ```
    *Note: `duration` defaults to 60 minutes. `date` and `time` default to current timestamp if omitted.*
  - **Response (`201 Created`)**: `SessionResponse`.

- **`GET /sessions`**
  - **Summary**: Retrieve session logs with optional filters.
  - **Query Parameters**:
    - `member_id` *(optional, UUID)*: Filter by member ID.
    - `start_date` *(optional, date, YYYY-MM-DD)*: Filter sessions on or after date.
    - `end_date` *(optional, date, YYYY-MM-DD)*: Filter sessions on or before date.
  - **Response (`200 OK`)**: `List[SessionResponse]`.

- **`DELETE /sessions/{id}`**
  - **Summary**: Revert / delete a check-in session.
  - **Business Rules**: Removes the session log entry and increments `remaining_sessions` back on the linked subscription (reactivating it if it was inactive).
  - **Path Parameters**:
    - `id` *(UUID)*: Session unique identifier.
  - **Response (`204 No Content`)**.

