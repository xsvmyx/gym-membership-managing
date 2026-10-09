"""Business logic service for gym members."""

from typing import List, Optional
from uuid import UUID
from fastapi import HTTPException, status

from app.repos.member_repo import MemberRepository
from app.repos.session_repo import SessionRepository
from app.repos.subscription_repo import SubscriptionRepository
from app.schemas.member import (
    MemberCreate,
    MemberDetailResponse,
    MemberResponse,
    MemberUpdate,
)
from app.schemas.session import SessionResponse
from app.schemas.subscription import SubscriptionResponse


class MemberService:
    """Service handling member management business rules."""

    def __init__(
        self,
        member_repo: MemberRepository,
        subscription_repo: SubscriptionRepository,
        session_repo: SessionRepository,
    ) -> None:
        self.member_repo: MemberRepository = member_repo
        self.subscription_repo: SubscriptionRepository = subscription_repo
        self.session_repo: SessionRepository = session_repo

    def create_member(self, member_in: MemberCreate) -> MemberResponse:
        """Create a new gym member, verifying uniqueness of the phone number."""
        existing_member = self.member_repo.get_by_phone(member_in.phone)
        if existing_member:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"A member with phone '{member_in.phone}' already exists.",
            )

        data = member_in.model_dump(exclude_unset=True)
        created = self.member_repo.create(data)
        if not created:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create member in database.",
            )
        return MemberResponse.model_validate(created)

    def list_members(self, search: Optional[str] = None) -> List[MemberResponse]:
        """List members with optional query filtering on first_name, last_name, or phone."""
        records = self.member_repo.search_members(query=search)
        return [MemberResponse.model_validate(record) for record in records]

    def get_member_by_id(self, member_id: UUID) -> MemberDetailResponse:
        """
        Retrieve a single member along with active subscriptions and session history.
        """
        record = self.member_repo.get_by_id(member_id)
        if not record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Member with ID '{member_id}' not found.",
            )

        active_subs = self.subscription_repo.get_active_by_member_id(member_id)
        sessions = self.session_repo.get_by_member_id(member_id)

        return MemberDetailResponse(
            **record,
            active_subscriptions=[
                SubscriptionResponse.model_validate(sub) for sub in active_subs
            ],
            session_history=[
                SessionResponse.model_validate(sess) for sess in sessions
            ],
        )

    def update_member(self, member_id: UUID, member_in: MemberUpdate) -> MemberResponse:
        """Update existing member details."""
        existing = self.member_repo.get_by_id(member_id)
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Member with ID '{member_id}' not found.",
            )

        update_data = member_in.model_dump(exclude_unset=True)
        if "phone" in update_data and update_data["phone"] != existing.get("phone"):
            phone_check = self.member_repo.get_by_phone(update_data["phone"])
            if phone_check and str(phone_check.get("id")) != str(member_id):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"A member with phone '{update_data['phone']}' already exists.",
                )

        updated = self.member_repo.update(member_id, update_data)
        if not updated:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update member.",
            )
        return MemberResponse.model_validate(updated)

    def delete_member(self, member_id: UUID) -> None:
        """Delete a member by ID."""
        existing = self.member_repo.get_by_id(member_id)
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Member with ID '{member_id}' not found.",
            )
        success = self.member_repo.delete(member_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete member.",
            )
