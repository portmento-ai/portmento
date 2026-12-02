from typing import List, Optional
from sqlalchemy.orm import Session

from models.models import ToolDefinition


class ToolDefinitionRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_active_tools(self, tenant_id: int) -> List[ToolDefinition]:
        """
        Returns active, non-deleted tools for a tenant.
        """
        return (
            self.db.query(ToolDefinition)
            .filter(
                ToolDefinition.tenant_id == tenant_id,
                ToolDefinition.is_active == True,
                ToolDefinition.is_deleted == False,
            )
            .all()
        )

    def get_by_id(self, tool_id: int) -> Optional[ToolDefinition]:
        """
        Fetch a tool definition by its ID.
        """
        return self.db.query(ToolDefinition).filter(ToolDefinition.id == tool_id).first()
