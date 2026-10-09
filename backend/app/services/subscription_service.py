"""Business logic service for subscriptions."""

from typing import List
from uuid import UUID
from fastapi import HTTPException, status

from app.repos.member_repo import MemberRepository
from app.repos.subscription_repo import SubscriptionRepository
from app.schemas.subscription import (
    SubscriptionCreate,
    SubscriptionResponse,
    SubscriptionUpdate,
)


class SubscriptionService:
    """Service handling subscriptions and pass assignment rules."""

    def __init__(
        self,
        subscription_repo: SubscriptionRepository,
        member_repo: MemberRepository,
    ) -> None:
        self.subscription_repo: SubscriptionRepository = subscription_repo
        self.member_repo: MemberRepository = member_repo

    def create_subscription(
        self, subscription_in: SubscriptionCreate
    ) -> SubscriptionResponse:
        """Create and assign a new subscription to an existing gym member."""
        member = self.member_repo.get_by_id(subscription_in.member_id)
        if not member:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Member with ID '{subscription_in.member_id}' not found.",
            )

        data = subscription_in.model_dump(exclude_unset=True)
        created = self.subscription_repo.create(data)
        if not created:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create subscription in database.",
            )
        return SubscriptionResponse.model_validate(created)

    def get_subscriptions_by_member(
        self, member_id: UUID
    ) -> List[SubscriptionResponse]:
        """Retrieve all subscriptions for a specific member."""
        member = self.member_repo.get_by_id(member_id)
        if not member:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Member with ID '{member_id}' not found.",
            )

        records = self.subscription_repo.get_by_member_id(member_id)
        return [SubscriptionResponse.model_validate(r) for r in records]

    def list_all_subscriptions(self) -> List[SubscriptionResponse]:
        """Retrieve all subscriptions in the system."""
        records = self.subscription_repo.list_all()
        return [SubscriptionResponse.model_validate(r) for r in records]


    def get_subscription_by_id(self, subscription_id: UUID) -> SubscriptionResponse:
        """Retrieve a single subscription by ID."""
        record = self.subscription_repo.get_by_id(subscription_id)
        if not record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Subscription with ID '{subscription_id}' not found.",
            )
        return SubscriptionResponse.model_validate(record)

    def update_subscription(
        self, subscription_id: UUID, subscription_in: SubscriptionUpdate
    ) -> SubscriptionResponse:
        """Update subscription details."""
        existing = self.subscription_repo.get_by_id(subscription_id)
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Subscription with ID '{subscription_id}' not found.",
            )

        update_data = subscription_in.model_dump(exclude_unset=True)

        # Business rule: if remaining_sessions is updated to 0 and is_active not specified, deactivate
        if "remaining_sessions" in update_data and "is_active" not in update_data:
            if update_data["remaining_sessions"] == 0:
                update_data["is_active"] = False

        updated = self.subscription_repo.update(subscription_id, update_data)
        if not updated:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update subscription.",
            )
        return SubscriptionResponse.model_validate(updated)

    def delete_subscription(self, subscription_id: UUID) -> None:
        """Cancel/Delete a subscription."""
        existing = self.subscription_repo.get_by_id(subscription_id)
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Subscription with ID '{subscription_id}' not found.",
            )
        success = self.subscription_repo.delete(subscription_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete subscription.",
            )
