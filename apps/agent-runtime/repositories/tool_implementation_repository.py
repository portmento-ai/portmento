from typing import Optional
from sqlalchemy.orm import Session

from models.models import ToolBindings


class ToolBindingsRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_active_for_tool(self, tool_definition_id: int) -> Optional[ToolBindings]:
        """
        Get the single active binding for a tool definition.
        """
        return (
            self.db.query(ToolBindings)
            .filter(
                ToolBindings.tool_definition_id == tool_definition_id,
                ToolBindings.is_active == True,
            )
            .first()
        )
