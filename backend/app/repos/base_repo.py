"""Base repository for Supabase database access."""

from datetime import date, datetime, time
from typing import Any, Dict, List, Optional, Union
from uuid import UUID
from supabase import Client


class BaseRepository:
    """Base repository class interacting with a Supabase PostgreSQL table."""

    def __init__(self, client: Client, table_name: str) -> None:
        self.client: Client = client
        self.table_name: str = table_name

    def _prepare_data(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Convert UUID, date, time, and datetime objects into JSON-compatible serializable values."""
        clean_data: Dict[str, Any] = {}
        for key, value in data.items():
            if value is None:
                continue
            elif isinstance(value, UUID):
                clean_data[key] = str(value)
            elif isinstance(value, (date, datetime, time)):
                clean_data[key] = value.isoformat()
            else:
                clean_data[key] = value
        return clean_data

    def create(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Insert a single row into the table."""
        payload = self._prepare_data(data)
        response = self.client.table(self.table_name).insert(payload).execute()
        if response.data and len(response.data) > 0:
            return response.data[0]
        return {}

    def get_by_id(self, record_id: Union[UUID, str]) -> Optional[Dict[str, Any]]:
        """Retrieve a single row by its UUID primary key."""
        str_id = str(record_id)
        response = self.client.table(self.table_name).select("*").eq("id", str_id).execute()
        if response.data and len(response.data) > 0:
            return response.data[0]
        return None

    def list_all(self) -> List[Dict[str, Any]]:
        """List all rows in the table."""
        response = self.client.table(self.table_name).select("*").execute()
        return response.data or []

    def update(self, record_id: Union[UUID, str], data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Update an existing row by ID."""
        str_id = str(record_id)
        payload = self._prepare_data(data)
        if not payload:
            return self.get_by_id(record_id)
        response = (
            self.client.table(self.table_name)
            .update(payload)
            .eq("id", str_id)
            .execute()
        )
        if response.data and len(response.data) > 0:
            return response.data[0]
        return None

    def delete(self, record_id: Union[UUID, str]) -> bool:
        """Delete a row by ID."""
        str_id = str(record_id)
        response = self.client.table(self.table_name).delete().eq("id", str_id).execute()
        return bool(response.data and len(response.data) > 0)
