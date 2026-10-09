# Technical Specifications & Prompt: Backend FastAPI - Gym Management System

## 1. Project Overview & Objective
The goal is to develop a lightweight, clean, and robust backend REST API for a local gym management application.
The application allows the gym administrator to:
- Authenticate into the system.
- Manage gym members (CRUD).
- Manage subscriptions/session passes (CRUD).
- Process check-ins (sessions) and automatically decrement remaining sessions from active subscriptions.

---

## 2. Tech Stack & Environment
- **Package & Project Management:** `uv` (Python)
- **Web Framework:** FastAPI
- **Database & Auth:** Supabase (PostgreSQL / Python SDK `supabase`)
- **Data Validation & Schemas:** Pydantic v2
- **Configuration Management:** `pydantic-settings` (loading variables from `.env`)

---

## 3. Architecture & Design Patterns

The application must **strictly enforce the Repository-Service-Router pattern** and utilize FastAPI's dependency injection (`Depends`).

### ARCHITECTURAL RULES:
1. **Routers (Controllers):** Must contain **no business logic** and **never interact directly with the database**. They handle HTTP requests/responses, validate input via Pydantic schemas, and delegate tasks to Services.
2. **Services (Business Logic):** Contain all core business rules (checking subscription validity, decrementing remaining sessions, handling expiration logic). They interact with one or more Repositories to perform data operations.
3. **Repositories (Data Access):**
   - Each Repository receives an instance of the Supabase `Client` in its `__init__` constructor.
   - The Supabase client is initialized using the **`service_role`** key to bypass RLS restrictions where necessary.
   - Repositories execute database queries (`select`, `insert`, `update`, `delete`).
4. **Dependency Injection (`dependencies.py`):**
   - **Never instantiate Repositories or Services directly inside Routers or Services.**
   - The `dependencies.py` module imports settings from `core/settings.py`.
   - It provides factory functions (`get_xx_repository`, `get_xx_service`) injected into FastAPI route handlers using `Depends()`.

### Directory Structure:
```text
app/
├── core/
│   └── settings.py          # Pydantic Settings (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, JWT_SECRET)
├── db/
│   └── supabase.py          # Supabase Client initialization using Service Role Key
├── repos/                   # Repositories (Database access)
│   ├── base_repo.py
│   ├── member_repo.py
│   ├── subscription_repo.py
│   └── session_repo.py
├── schemas/                 # Pydantic Schemas (Request/Response validation)
│   ├── auth.py
│   ├── member.py
│   ├── subscription.py
│   └── session.py
├── services/                # Business Logic Services
│   ├── auth_service.py
│   ├── member_service.py
│   ├── subscription_service.py
│   └── session_service.py
├── routers/                 # FastAPI Routers / Endpoints
│   ├── auth.py
│   ├── members.py
│   ├── subscriptions.py
│   └── sessions.py
├── dependencies.py          # FastAPI dependency injection setup
└── main.py                  # Entry point for the FastAPI application
4. Database Schema (Supabase / PostgreSQL)
Table: users (Managed by Supabase Auth)
Predefined administrator credentials for platform management.

Table: members
id: UUID (Primary Key, default gen_random_uuid())

last_name: String (NOT NULL)

first_name: String (NOT NULL)

phone: String (Unique, NOT NULL)

birth_date: Date

registration_date: Date (Default CURRENT_DATE)

Table: subscriptions
id: UUID (Primary Key, default gen_random_uuid())

member_id: UUID (Foreign Key -> members.id ON DELETE CASCADE)

plan_type: String (e.g., "10-Session Pass", "Monthly Pass")

total_sessions: Integer (e.g., 10, NULL for unlimited)

remaining_sessions: Integer (e.g., 10)

purchase_date: Timestamp / Date (Default now())

is_active: Boolean (Default true)

Table: sessions
id: UUID (Primary Key, default gen_random_uuid())

member_id: UUID (Foreign Key -> members.id ON DELETE CASCADE)

date: Date (Default CURRENT_DATE)

time: Time (Default CURRENT_TIME)

duration: Integer (Duration in minutes, e.g., 60)

5. Routers & Endpoints Specification
A. Authentication Router (/auth)
POST /auth/login: Authenticate the predefined administrator using Supabase Auth (email/password) and return a JWT access token. (No registration endpoint required).

B. Members Router (/members)
POST /members: Create a new gym member (members).

GET /members: List all members (with search filter by last_name, first_name, or phone).

GET /members/{id}: Retrieve a single member by ID along with their active subscriptions and session history.

PUT /members/{id}: Update member details.

DELETE /members/{id}: Delete a member.

C. Subscriptions Router (/subscriptions)
POST /subscriptions: Create and assign a new subscription/pass (subscriptions) to a member.

GET /subscriptions/member/{member_id}: Get all subscriptions for a specific member.

PUT /subscriptions/{id}: Update subscription details.

DELETE /subscriptions/{id}: Cancel/Delete a subscription.

D. Sessions & Check-In Router (/sessions)
POST /sessions/check-in:

The SessionService checks if the member has an active subscription (is_active = true AND remaining_sessions > 0).

If no valid subscription exists: Raise HTTPException(status_code=400, detail="No active subscription or remaining sessions available").

If a valid subscription exists:

Insert a new session entry in sessions (member_id, date, time, duration).

Decrement remaining_sessions by 1 in subscriptions.

If remaining_sessions reaches 0, automatically update is_active = false.

GET /sessions: Get session logs (with optional filters by member_id or date range).

DELETE /sessions/{id}: Revert/Delete a logged session (and increment the corresponding remaining_sessions back if applicable).

6. Implementation Guidelines
Enforce strict Python typing (type hints) throughout the codebase.

Handle HTTP exceptions gracefully using HTTPException (e.g., 404 Not Found, 400 Bad Request, 401 Unauthorized).

Define distinct Pydantic models per resource: XXCreate, XXUpdate, XXResponse.

Ensure configuration values (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) are loaded via Pydantic BaseSettings in core/settings.py