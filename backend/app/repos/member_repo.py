"""Repository for gym members."""

from typing import Any, Dict, List, Optional, Union
from uuid import UUID
from supabase import Client
from app.repos.base_repo import BaseRepository


class MemberRepository(BaseRepository):
    """Data access layer for members table."""

    def __init__(self, client: Client) -> None:
        super().__init__(client=client, table_name="members")

    def get_by_phone(self, phone: str) -> Optional[Dict[str, Any]]:
        """Retrieve a member by phone number."""
        response = self.client.table(self.table_name).select("*").eq("phone", phone.strip()).execute()
        if response.data and len(response.data) > 0:
            return response.data[0]
        return None

    def search_members(self, query: Optional[str] = None) -> List[Dict[str, Any]]:
        """Search members by first_name, last_name, or phone."""
        if not query or not query.strip():
            return self.list_all()

        search_term = query.strip()
        # PostgREST 'or' syntax: or=(first_name.ilike.%search%,last_name.ilike.%search%,phone.ilike.%search%)
        filter_expr = (
            f"first_name.ilike.%{search_term}%,"
            f"last_name.ilike.%{search_term}%,"
            f"phone.ilike.%{search_term}%"
        )
        response = self.client.table(self.table_name).select("*").or_(filter_expr).execute()
        return response.data or []
