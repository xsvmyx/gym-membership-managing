"""Repository for member subscriptions."""

from typing import Any, Dict, List, Optional, Union
from uuid import UUID
from supabase import Client
from app.repos.base_repo import BaseRepository


class SubscriptionRepository(BaseRepository):
    """Data access layer for subscriptions table."""

    def __init__(self, client: Client) -> None:
        super().__init__(client=client, table_name="subscriptions")

    def get_by_member_id(self, member_id: Union[UUID, str]) -> List[Dict[str, Any]]:
        """Retrieve all subscriptions for a specific member."""
        str_member_id = str(member_id)
        response = (
            self.client.table(self.table_name)
            .select("*")
            .eq("member_id", str_member_id)
            .order("purchase_date", desc=True)
            .execute()
        )
        return response.data or []

    def get_active_by_member_id(self, member_id: Union[UUID, str]) -> List[Dict[str, Any]]:
        """Retrieve active subscriptions for a specific member."""
        str_member_id = str(member_id)
        response = (
            self.client.table(self.table_name)
            .select("*")
            .eq("member_id", str_member_id)
            .eq("is_active", True)
            .order("purchase_date", desc=False)
            .execute()
        )
        return response.data or []

    def decrement_sessions(
        self,
        subscription_id: Union[UUID, str],
        current_remaining: int,
    ) -> Optional[Dict[str, Any]]:
        """
        Decrement remaining sessions by 1.
        If new remaining count reaches 0, set is_active = False.
        """
        new_remaining = max(0, current_remaining - 1)
        update_data = {
            "remaining_sessions": new_remaining,
            "is_active": new_remaining > 0,
        }
        return self.update(subscription_id, update_data)

    def increment_sessions(
        self,
        subscription_id: Union[UUID, str],
        current_remaining: int,
    ) -> Optional[Dict[str, Any]]:
        """
        Increment remaining sessions by 1 when reverting a session.
        If it was inactive, reactivate it (is_active = True).
        """
        new_remaining = current_remaining + 1
        update_data = {
            "remaining_sessions": new_remaining,
            "is_active": True,
        }
        return self.update(subscription_id, update_data)
