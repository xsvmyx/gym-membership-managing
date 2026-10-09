"""Subscriptions router."""

from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, status

from app.dependencies import get_subscription_service
from app.schemas.subscription import (
    SubscriptionCreate,
    SubscriptionResponse,
    SubscriptionUpdate,
)
from app.services.subscription_service import SubscriptionService

router = APIRouter()


@router.post(
    "",
    response_model=SubscriptionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create Subscription",
    description="Create and assign a new subscription or pass to a member.",
)
def create_subscription(
    subscription_in: SubscriptionCreate,
    subscription_service: SubscriptionService = Depends(get_subscription_service),
) -> SubscriptionResponse:
    """Create and assign a new subscription."""
    return subscription_service.create_subscription(subscription_in)


@router.get(
    "",
    response_model=List[SubscriptionResponse],
    status_code=status.HTTP_200_OK,
    summary="List All Subscriptions",
    description="Retrieve all subscriptions across members.",
)
def list_subscriptions(
    subscription_service: SubscriptionService = Depends(get_subscription_service),
) -> List[SubscriptionResponse]:
    """Retrieve all subscriptions."""
    return subscription_service.list_all_subscriptions()



@router.get(
    "/member/{member_id}",
    response_model=List[SubscriptionResponse],
    status_code=status.HTTP_200_OK,
    summary="Get Member Subscriptions",
    description="Retrieve all subscriptions for a specific gym member.",
)
def get_member_subscriptions(
    member_id: UUID,
    subscription_service: SubscriptionService = Depends(get_subscription_service),
) -> List[SubscriptionResponse]:
    """Get all subscriptions assigned to the specified member."""
    return subscription_service.get_subscriptions_by_member(member_id)


@router.put(
    "/{id}",
    response_model=SubscriptionResponse,
    status_code=status.HTTP_200_OK,
    summary="Update Subscription",
    description="Update subscription details such as plan type, remaining sessions, or active status.",
)
def update_subscription(
    id: UUID,
    subscription_in: SubscriptionUpdate,
    subscription_service: SubscriptionService = Depends(get_subscription_service),
) -> SubscriptionResponse:
    """Update subscription details."""
    return subscription_service.update_subscription(
        subscription_id=id, subscription_in=subscription_in
    )


@router.delete(
    "/{id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete Subscription",
    description="Cancel or delete a subscription.",
)
def delete_subscription(
    id: UUID,
    subscription_service: SubscriptionService = Depends(get_subscription_service),
) -> None:
    """Delete a subscription."""
    subscription_service.delete_subscription(subscription_id=id)
