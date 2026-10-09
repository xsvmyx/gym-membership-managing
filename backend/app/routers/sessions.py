"""Sessions and check-in router."""

from datetime import date
from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, Query, status

from app.dependencies import get_session_service
from app.schemas.session import CheckInRequest, SessionResponse
from app.services.session_service import SessionService

router = APIRouter()


@router.post(
    "/check-in",
    response_model=SessionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Process Check-In",
    description=(
        "Check-in a member. Verifies active subscription, logs session, and "
        "automatically decrements remaining sessions."
    ),
)
def check_in(
    check_in_in: CheckInRequest,
    session_service: SessionService = Depends(get_session_service),
) -> SessionResponse:
    """Process a member check-in."""
    return session_service.check_in(check_in_in)


@router.get(
    "",
    response_model=List[SessionResponse],
    status_code=status.HTTP_200_OK,
    summary="List Session Logs",
    description="Retrieve session logs with optional filters by member ID, start date, or end date.",
)
def list_sessions(
    member_id: Optional[UUID] = Query(
        default=None, description="Filter sessions by member ID"
    ),
    start_date: Optional[date] = Query(
        default=None, description="Filter sessions on or after this date"
    ),
    end_date: Optional[date] = Query(
        default=None, description="Filter sessions on or before this date"
    ),
    session_service: SessionService = Depends(get_session_service),
) -> List[SessionResponse]:
    """Retrieve session logs."""
    return session_service.list_sessions(
        member_id=member_id,
        start_date=start_date,
        end_date=end_date,
    )


@router.delete(
    "/{id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete / Revert Session",
    description="Revert a logged check-in session and increment remaining sessions back if applicable.",
)
def delete_session(
    id: UUID,
    session_service: SessionService = Depends(get_session_service),
) -> None:
    """Revert or delete a session entry."""
    session_service.delete_session(session_id=id)
