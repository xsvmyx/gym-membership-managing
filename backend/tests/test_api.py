"""Comprehensive Tests for Gym Management API."""

from datetime import date
from typing import Any, Dict, List, Optional
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.dependencies import (
    get_auth_service,
    get_member_repository,
    get_session_repository,
    get_subscription_repository,
)
from app.main import app
from app.repos.member_repo import MemberRepository
from app.repos.session_repo import SessionRepository
from app.repos.subscription_repo import SubscriptionRepository
from app.schemas.auth import LoginRequest, TokenResponse
from app.services.auth_service import AuthService


class MockMemberRepository(MemberRepository):
    def __init__(self):
        self.members: Dict[str, Dict[str, Any]] = {}

    def create(self, data: Dict[str, Any]) -> Dict[str, Any]:
        record = {
            "id": str(data.get("id") or uuid4()),
            "first_name": data["first_name"],
            "last_name": data["last_name"],
            "phone": data["phone"],
            "birth_date": data.get("birth_date"),
            "registration_date": data.get("registration_date") or date.today().isoformat(),
            "created_at": "2026-10-07T12:00:00Z",
        }
        self.members[record["id"]] = record
        return record

    def get_by_id(self, member_id):
        return self.members.get(str(member_id))

    def get_by_phone(self, phone: str):
        for m in self.members.values():
            if m["phone"] == phone.strip():
                return m
        return None

    def search_members(self, query: Optional[str] = None):
        if not query:
            return list(self.members.values())
        q = query.lower()
        return [
            m for m in self.members.values()
            if q in m["first_name"].lower() or q in m["last_name"].lower() or q in m["phone"]
        ]

    def update(self, member_id, data: Dict[str, Any]):
        str_id = str(member_id)
        if str_id not in self.members:
            return None
        self.members[str_id].update(data)
        return self.members[str_id]

    def delete(self, member_id) -> bool:
        str_id = str(member_id)
        if str_id in self.members:
            del self.members[str_id]
            return True
        return False


class MockSubscriptionRepository(SubscriptionRepository):
    def __init__(self):
        self.subscriptions: Dict[str, Dict[str, Any]] = {}

    def create(self, data: Dict[str, Any]) -> Dict[str, Any]:
        record = {
            "id": str(data.get("id") or uuid4()),
            "member_id": str(data["member_id"]),
            "plan_type": data["plan_type"],
            "total_sessions": data.get("total_sessions"),
            "remaining_sessions": data.get("remaining_sessions", 0),
            "purchase_date": "2026-10-07T12:00:00Z",
            "is_active": data.get("is_active", True),
            "created_at": "2026-10-07T12:00:00Z",
        }
        self.subscriptions[record["id"]] = record
        return record

    def get_by_id(self, subscription_id):
        return self.subscriptions.get(str(subscription_id))

    def get_by_member_id(self, member_id):
        return [
            s for s in self.subscriptions.values()
            if s["member_id"] == str(member_id)
        ]

    def get_active_by_member_id(self, member_id):
        return [
            s for s in self.subscriptions.values()
            if s["member_id"] == str(member_id) and s["is_active"]
        ]

    def update(self, subscription_id, data: Dict[str, Any]):
        str_id = str(subscription_id)
        if str_id not in self.subscriptions:
            return None
        self.subscriptions[str_id].update(data)
        return self.subscriptions[str_id]

    def decrement_sessions(self, subscription_id, current_remaining: int):
        new_remaining = max(0, current_remaining - 1)
        return self.update(
            subscription_id,
            {"remaining_sessions": new_remaining, "is_active": new_remaining > 0},
        )

    def increment_sessions(self, subscription_id, current_remaining: int):
        new_remaining = current_remaining + 1
        return self.update(
            subscription_id,
            {"remaining_sessions": new_remaining, "is_active": True},
        )

    def delete(self, subscription_id) -> bool:
        str_id = str(subscription_id)
        if str_id in self.subscriptions:
            del self.subscriptions[str_id]
            return True
        return False


class MockSessionRepository(SessionRepository):
    def __init__(self):
        self.sessions: Dict[str, Dict[str, Any]] = {}

    def create(self, data: Dict[str, Any]) -> Dict[str, Any]:
        record = {
            "id": str(data.get("id") or uuid4()),
            "member_id": str(data["member_id"]),
            "subscription_id": str(data.get("subscription_id")) if data.get("subscription_id") else None,
            "date": data.get("date") or "2026-10-07",
            "time": data.get("time") or "10:00:00",
            "duration": data.get("duration", 60),
            "created_at": "2026-10-07T10:00:00Z",
        }
        self.sessions[record["id"]] = record
        return record

    def get_by_id(self, session_id):
        return self.sessions.get(str(session_id))

    def get_by_member_id(self, member_id):
        return [
            s for s in self.sessions.values()
            if s["member_id"] == str(member_id)
        ]

    def list_sessions(self, member_id=None, start_date=None, end_date=None):
        results = list(self.sessions.values())
        if member_id:
            results = [s for s in results if s["member_id"] == str(member_id)]
        if start_date:
            results = [s for s in results if str(s["date"]) >= str(start_date)]
        if end_date:
            results = [s for s in results if str(s["date"]) <= str(end_date)]
        return results

    def delete(self, session_id) -> bool:
        str_id = str(session_id)
        if str_id in self.sessions:
            del self.sessions[str_id]
            return True
        return False


class MockAuthService(AuthService):
    def __init__(self):
        pass

    def login(self, credentials: LoginRequest) -> TokenResponse:
        if credentials.email == "admin@gym.com" and credentials.password == "admin123":
            return TokenResponse(
                access_token="mock_jwt_token_admin",
                token_type="bearer",
                expires_in=3600,
                user={"id": str(uuid4()), "email": credentials.email, "role": "admin"},
            )
        from fastapi import HTTPException
        raise HTTPException(status_code=401, detail="Invalid email or password")


@pytest.fixture
def mock_env():
    mock_member_repo = MockMemberRepository()
    mock_sub_repo = MockSubscriptionRepository()
    mock_sess_repo = MockSessionRepository()
    mock_auth_svc = MockAuthService()

    app.dependency_overrides[get_member_repository] = lambda: mock_member_repo
    app.dependency_overrides[get_subscription_repository] = lambda: mock_sub_repo
    app.dependency_overrides[get_session_repository] = lambda: mock_sess_repo
    app.dependency_overrides[get_auth_service] = lambda: mock_auth_svc

    client = TestClient(app)
    yield client, mock_member_repo, mock_sub_repo, mock_sess_repo
    app.dependency_overrides.clear()


def test_health_check(mock_env):
    client, _, _, _ = mock_env
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}

    res_root = client.get("/")
    assert res_root.status_code == 200
    assert res_root.json()["status"] == "healthy"


def test_auth_login(mock_env):
    client, _, _, _ = mock_env
    # Successful login
    res = client.post("/auth/login", json={"email": "admin@gym.com", "password": "admin123"})
    assert res.status_code == 200
    data = res.json()
    assert data["access_token"] == "mock_jwt_token_admin"
    assert data["token_type"] == "bearer"

    # Failed login
    res_fail = client.post("/auth/login", json={"email": "admin@gym.com", "password": "wrongpassword"})
    assert res_fail.status_code == 401


def test_member_crud_and_search(mock_env):
    client, _, _, _ = mock_env

    # 1. Create Member
    create_payload = {
        "first_name": "Jean",
        "last_name": "Dupont",
        "phone": "+33612345678",
        "birth_date": "1990-05-15",
    }
    res = client.post("/members", json=create_payload)
    assert res.status_code == 201
    member = res.json()
    assert member["first_name"] == "Jean"
    assert member["phone"] == "+33612345678"
    member_id = member["id"]

    # 2. Duplicate phone rejected
    res_dup = client.post("/members", json=create_payload)
    assert res_dup.status_code == 400

    # 3. List members with search
    res_list = client.get("/members?search=Jean")
    assert res_list.status_code == 200
    assert len(res_list.json()) == 1

    res_list_none = client.get("/members?search=Unknown")
    assert res_list_none.status_code == 200
    assert len(res_list_none.json()) == 0

    # 4. Get member details
    res_detail = client.get(f"/members/{member_id}")
    assert res_detail.status_code == 200
    detail = res_detail.json()
    assert detail["id"] == member_id
    assert detail["active_subscriptions"] == []
    assert detail["session_history"] == []

    # 5. Update member
    res_update = client.put(f"/members/{member_id}", json={"first_name": "Jean-Pierre"})
    assert res_update.status_code == 200
    assert res_update.json()["first_name"] == "Jean-Pierre"

    # 6. Delete member
    res_del = client.delete(f"/members/{member_id}")
    assert res_del.status_code == 204

    # 7. Member now 404
    res_not_found = client.get(f"/members/{member_id}")
    assert res_not_found.status_code == 404


def test_member_phone_conflict_on_update(mock_env):
    client, _, _, _ = mock_env
    # Create two members
    m1 = client.post("/members", json={"first_name": "Alice", "last_name": "Smith", "phone": "111"}).json()
    m2 = client.post("/members", json={"first_name": "Bob", "last_name": "Jones", "phone": "222"}).json()

    # Try updating m2 with m1's phone -> 400
    res = client.put(f"/members/{m2['id']}", json={"phone": "111"})
    assert res.status_code == 400


def test_subscriptions_and_check_in_flow(mock_env):
    client, _, _, _ = mock_env

    # Create Member
    m_res = client.post("/members", json={
        "first_name": "Sophie",
        "last_name": "Martin",
        "phone": "+33698765432",
    })
    member_id = m_res.json()["id"]

    # Try check-in before having any subscription -> Should raise 400
    ci_fail = client.post("/sessions/check-in", json={"member_id": member_id, "duration": 60})
    assert ci_fail.status_code == 400
    assert ci_fail.json()["detail"] == "No active subscription or remaining sessions available"

    # Create a 2-session pass
    sub_res = client.post("/subscriptions", json={
        "member_id": member_id,
        "plan_type": "2-Session Pass",
        "total_sessions": 2,
        "remaining_sessions": 2,
    })
    assert sub_res.status_code == 201
    sub = sub_res.json()
    sub_id = sub["id"]
    assert sub["remaining_sessions"] == 2
    assert sub["is_active"] is True

    # First check-in
    ci1 = client.post("/sessions/check-in", json={"member_id": member_id, "duration": 60})
    assert ci1.status_code == 201
    session1_id = ci1.json()["id"]

    # Verify subscription has 1 session left and still active
    sub_check1 = client.get(f"/subscriptions/member/{member_id}").json()[0]
    assert sub_check1["remaining_sessions"] == 1
    assert sub_check1["is_active"] is True

    # Second check-in (uses last remaining session)
    ci2 = client.post("/sessions/check-in", json={"member_id": member_id, "duration": 45})
    assert ci2.status_code == 201

    # Verify subscription is now 0 remaining and is_active = False automatically
    sub_check2 = client.get(f"/subscriptions/member/{member_id}").json()[0]
    assert sub_check2["remaining_sessions"] == 0
    assert sub_check2["is_active"] is False

    # Third check-in should fail because no remaining sessions
    ci3 = client.post("/sessions/check-in", json={"member_id": member_id, "duration": 60})
    assert ci3.status_code == 400
    assert ci3.json()["detail"] == "No active subscription or remaining sessions available"

    # Revert session 1 -> Should increment remaining sessions back and reactivate subscription
    del_res = client.delete(f"/sessions/{session1_id}")
    assert del_res.status_code == 204

    sub_reverted = client.get(f"/subscriptions/member/{member_id}").json()[0]
    assert sub_reverted["remaining_sessions"] == 1
    assert sub_reverted["is_active"] is True

    # Now check-in can succeed again!
    ci4 = client.post("/sessions/check-in", json={"member_id": member_id, "duration": 60})
    assert ci4.status_code == 201


def test_unlimited_subscription_check_in(mock_env):
    client, _, _, _ = mock_env

    # Create Member
    m_res = client.post("/members", json={
        "first_name": "Marc",
        "last_name": "Lemoine",
        "phone": "+33611223344",
    })
    member_id = m_res.json()["id"]

    # Create unlimited monthly pass (total_sessions = None)
    sub_res = client.post("/subscriptions", json={
        "member_id": member_id,
        "plan_type": "Monthly Unlimited Pass",
        "total_sessions": None,
    })
    assert sub_res.status_code == 201
    assert sub_res.json()["total_sessions"] is None

    # Check in multiple times without decrementing or error
    for _ in range(3):
        ci = client.post("/sessions/check-in", json={"member_id": member_id, "duration": 60})
        assert ci.status_code == 201

    # Check member details has 3 sessions in history
    m_detail = client.get(f"/members/{member_id}").json()
    assert len(m_detail["session_history"]) == 3
    assert len(m_detail["active_subscriptions"]) == 1


def test_subscription_direct_crud(mock_env):
    client, _, _, _ = mock_env

    m = client.post("/members", json={"first_name": "Paul", "last_name": "Valery", "phone": "555"}).json()
    sub = client.post("/subscriptions", json={
        "member_id": m["id"],
        "plan_type": "10-Session Pass",
        "total_sessions": 10,
        "remaining_sessions": 10,
    }).json()

    # Update subscription
    update_res = client.put(f"/subscriptions/{sub['id']}", json={"plan_type": "12-Session Pass"})
    assert update_res.status_code == 200
    assert update_res.json()["plan_type"] == "12-Session Pass"

    # Delete subscription
    del_res = client.delete(f"/subscriptions/{sub['id']}")
    assert del_res.status_code == 204

    # Verify deleted
    get_res = client.get(f"/subscriptions/member/{m['id']}")
    assert len(get_res.json()) == 0


def test_session_filtering(mock_env):
    client, _, _, _ = mock_env

    m = client.post("/members", json={"first_name": "Leo", "last_name": "Tolstoi", "phone": "777"}).json()
    client.post("/subscriptions", json={"member_id": m["id"], "plan_type": "Pass", "total_sessions": 10})

    client.post("/sessions/check-in", json={"member_id": m["id"], "date": "2026-10-01", "duration": 60})
    client.post("/sessions/check-in", json={"member_id": m["id"], "date": "2026-10-05", "duration": 45})

    # Filter by date
    filtered = client.get("/sessions?start_date=2026-10-04&end_date=2026-10-06").json()
    assert len(filtered) == 1
    assert filtered[0]["date"] == "2026-10-05"
