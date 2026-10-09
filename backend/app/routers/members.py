"""Members router."""

from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, Query, status

from app.dependencies import get_member_service
from app.schemas.member import (
    MemberCreate,
    MemberDetailResponse,
    MemberResponse,
    MemberUpdate,
)
from app.services.member_service import MemberService

router = APIRouter()


@router.post(
    "",
    response_model=MemberResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create Gym Member",
    description="Register a new gym member in the system.",
)
def create_member(
    member_in: MemberCreate,
    member_service: MemberService = Depends(get_member_service),
) -> MemberResponse:
    """Create a new gym member."""
    return member_service.create_member(member_in)


@router.get(
    "",
    response_model=List[MemberResponse],
    status_code=status.HTTP_200_OK,
    summary="List Members",
    description="List all members with optional search by first name, last name, or phone number.",
)
def list_members(
    search: Optional[str] = Query(
        default=None,
        description="Filter by last name, first name, or phone number",
    ),
    member_service: MemberService = Depends(get_member_service),
) -> List[MemberResponse]:
    """Retrieve all gym members matching optional search query."""
    return member_service.list_members(search=search)


@router.get(
    "/{id}",
    response_model=MemberDetailResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Member Details",
    description="Retrieve a single member by ID along with active subscriptions and session history.",
)
def get_member(
    id: UUID,
    member_service: MemberService = Depends(get_member_service),
) -> MemberDetailResponse:
    """Retrieve member by ID with their active subscriptions and session history."""
    return member_service.get_member_by_id(member_id=id)


@router.put(
    "/{id}",
    response_model=MemberResponse,
    status_code=status.HTTP_200_OK,
    summary="Update Member",
    description="Update an existing gym member's details.",
)
def update_member(
    id: UUID,
    member_in: MemberUpdate,
    member_service: MemberService = Depends(get_member_service),
) -> MemberResponse:
    """Update gym member details."""
    return member_service.update_member(member_id=id, member_in=member_in)


@router.delete(
    "/{id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete Member",
    description="Delete a gym member from the system.",
)
def delete_member(
    id: UUID,
    member_service: MemberService = Depends(get_member_service),
) -> None:
    """Delete gym member."""
    member_service.delete_member(member_id=id)
