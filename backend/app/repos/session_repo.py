"""Repository for member check-in sessions."""

from datetime import date
from typing import Any, Dict, List, Optional, Union
from uuid import UUID
from supabase import Client
from app.repos.base_repo import BaseRepository


class SessionRepository(BaseRepository):
    """Data access layer for sessions table."""

    def __init__(self, client: Client) -> None:
        super().__init__(client=client, table_name="sessions")

    def get_by_member_id(self, member_id: Union[UUID, str]) -> List[Dict[str, Any]]:
        """Retrieve all session logs for a specific member."""
        str_member_id = str(member_id)
        response = (
            self.client.table(self.table_name)
            .select("*")
            .eq("member_id", str_member_id)
            .order("date", desc=True)
            .order("time", desc=True)
            .execute()
        )
        return response.data or []

    def list_sessions(
        self,
        member_id: Optional[Union[UUID, str]] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
    ) -> List[Dict[str, Any]]:
        """List sessions with optional filters by member ID and date range."""
        query = self.client.table(self.table_name).select("*")

        if member_id:
            query = query.eq("member_id", str(member_id))
        if start_date:
            query = query.gte("date", start_date.isoformat())
        if end_date:
            query = query.lte("date", end_date.isoformat())

        response = query.order("date", desc=True).order("time", desc=True).execute()
        return response.data or []
