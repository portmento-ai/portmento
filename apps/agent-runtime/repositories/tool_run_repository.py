from sqlalchemy.orm import Session

from models.models import ToolRun


class ToolRunRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, tool_run: ToolRun) -> ToolRun:
        """
        Log a tool execution.
        """
        self.db.add(tool_run)
        self.db.flush()
        return tool_run
