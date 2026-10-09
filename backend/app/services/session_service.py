"""Business logic service for check-ins and gym sessions."""

from datetime import date, datetime, time
from typing import List, Optional
from uuid import UUID
from fastapi import HTTPException, status

from app.repos.member_repo import MemberRepository
from app.repos.session_repo import SessionRepository
from app.repos.subscription_repo import SubscriptionRepository
from app.schemas.session import CheckInRequest, SessionResponse


class SessionService:
    """Service handling member check-ins and session logging."""

    def __init__(
        self,
        session_repo: SessionRepository,
        subscription_repo: SubscriptionRepository,
        member_repo: MemberRepository,
    ) -> None:
        self.session_repo: SessionRepository = session_repo
        self.subscription_repo: SubscriptionRepository = subscription_repo
        self.member_repo: MemberRepository = member_repo

    def check_in(self, check_in_in: CheckInRequest) -> SessionResponse:
        """
        Process a member check-in:
        1. Verifies member exists.
        2. Checks for an active subscription with remaining sessions.
        3. If none exists, raises 400 'No active subscription or remaining sessions available'.
        4. Logs the session.
        5. Decrements remaining_sessions (and deactivates if 0).
        """
        member = self.member_repo.get_by_id(check_in_in.member_id)
        if not member:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Member with ID '{check_in_in.member_id}' not found.",
            )

        active_subs = self.subscription_repo.get_active_by_member_id(check_in_in.member_id)

        # Find eligible active subscription:
        # Either unlimited pass (total_sessions is None) or pass with remaining_sessions > 0
        eligible_sub = None
        for sub in active_subs:
            total_sessions = sub.get("total_sessions")
            remaining = sub.get("remaining_sessions", 0)
            if total_sessions is None or remaining > 0:
                eligible_sub = sub
                break

        if not eligible_sub:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No active subscription or remaining sessions available",
            )

        # Prepare session data
        now = datetime.now()
        session_date = check_in_in.date or now.date()
        session_time = check_in_in.time or now.time().replace(microsecond=0)

        session_payload = {
            "member_id": check_in_in.member_id,
            "subscription_id": eligible_sub.get("id"),
            "date": session_date,
            "time": session_time,
            "duration": check_in_in.duration,
        }

        created_session = self.session_repo.create(session_payload)
        if not created_session:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to record check-in session.",
            )

        # If subscription has counted sessions, decrement by 1
        if eligible_sub.get("total_sessions") is not None:
            current_remaining = eligible_sub.get("remaining_sessions", 0)
            self.subscription_repo.decrement_sessions(
                subscription_id=eligible_sub["id"],
                current_remaining=current_remaining,
            )

        return SessionResponse.model_validate(created_session)

    def list_sessions(
        self,
        member_id: Optional[UUID] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
    ) -> List[SessionResponse]:
        """List session logs with optional filters."""
        records = self.session_repo.list_sessions(
            member_id=member_id,
            start_date=start_date,
            end_date=end_date,
        )
        return [SessionResponse.model_validate(r) for r in records]

    def delete_session(self, session_id: UUID) -> None:
        """
        Revert/Delete a logged session.
        If a subscription was decremented for this session, increment its remaining_sessions back.
        """
        session_record = self.session_repo.get_by_id(session_id)
        if not session_record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Session with ID '{session_id}' not found.",
            )

        # Revert subscription sessions if applicable
        subscription_id = session_record.get("subscription_id")
        if subscription_id:
            sub = self.subscription_repo.get_by_id(subscription_id)
            if sub and sub.get("total_sessions") is not None:
                current_remaining = sub.get("remaining_sessions", 0)
                self.subscription_repo.increment_sessions(
                    subscription_id=subscription_id,
                    current_remaining=current_remaining,
                )

        success = self.session_repo.delete(session_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete session.",
            )
