from typing import Optional
from sqlalchemy.orm import Session

from models.models import Agent


class AgentRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_active_by_id(self, agent_id: int) -> Optional[Agent]:
        return (
            self.db.query(Agent)
            .filter(Agent.id == agent_id, Agent.is_active == True)
            .first()
        )
