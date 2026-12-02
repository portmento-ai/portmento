from typing import Optional
from sqlalchemy.orm import Session

from models.models import Tenant


class TenantRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_nano_id(self, nano_id: str) -> Optional[Tenant]:
        """
        Fetch a tenant by its nano_id.
        """
        return (
            self.db.query(Tenant)
            .filter(Tenant.nano_id == nano_id)
            .first()
        )

    def get_by_id(self, tenant_id: int) -> Optional[Tenant]:
        """
        Fetch a tenant by its internal ID.
        """
        return self.db.query(Tenant).filter(Tenant.id == tenant_id).first()
