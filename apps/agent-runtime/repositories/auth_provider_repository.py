from typing import List, Optional
from sqlalchemy.orm import Session

from models.auth_models import TenantAuthProvider


class AuthProviderRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_active_providers_for_tenant(self, tenant_id: int) -> List[TenantAuthProvider]:
        """
        Fetch all active auth providers for a tenant.
        """
        return (
            self.db.query(TenantAuthProvider)
            .filter(
                TenantAuthProvider.tenant_id == tenant_id,
                TenantAuthProvider.is_active == True,
            )
            .all()
        )

    def get_by_id(self, provider_id: int) -> Optional[TenantAuthProvider]:
        """
        Fetch an auth provider by its internal ID.
        """
        return (
            self.db.query(TenantAuthProvider)
            .filter(TenantAuthProvider.id == provider_id)
            .first()
        )

    def get_by_issuer(self, tenant_id: int, issuer_url: str) -> Optional[TenantAuthProvider]:
        """
        Fetch an active auth provider by tenant and issuer URL.
        """
        return (
            self.db.query(TenantAuthProvider)
            .filter(
                TenantAuthProvider.tenant_id == tenant_id,
                TenantAuthProvider.issuer_url == issuer_url,
                TenantAuthProvider.is_active == True,
            )
            .first()
        )
