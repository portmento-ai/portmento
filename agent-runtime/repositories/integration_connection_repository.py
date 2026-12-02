from typing import Optional
from sqlalchemy.orm import Session

from models.models import IntegrationConnection


class IntegrationConnectionRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, connection_id: int) -> Optional[IntegrationConnection]:
        """
        Fetch connection details by ID.
        """
        return (
            self.db.query(IntegrationConnection)
            .filter(IntegrationConnection.id == connection_id)
            .first()
        )
