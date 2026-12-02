from datetime import datetime, timezone
from typing import Any, Dict, Optional
from sqlalchemy.orm import Session
from nanoid import generate as nanoid_generate

from models.auth_models import EndUserIdentity


class EndUserIdentityRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_subject_and_issuer(
        self, tenant_id: int, issuer_url: str, subject: str
    ) -> Optional[EndUserIdentity]:
        """
        Fetch an identity by tenant, issuer URL, and subject.
        """
        return (
            self.db.query(EndUserIdentity)
            .filter(
                EndUserIdentity.tenant_id == tenant_id,
                EndUserIdentity.issuer_url == issuer_url,
                EndUserIdentity.subject == subject,
            )
            .first()
        )

    def get_by_id(self, identity_id: int) -> Optional[EndUserIdentity]:
        """
        Fetch an identity by its internal ID.
        """
        return self.db.query(EndUserIdentity).filter(EndUserIdentity.id == identity_id).first()

    def create(
        self,
        tenant_id: int,
        end_user_id: int,
        auth_provider_id: Optional[int],
        issuer_url: str,
        subject: str,
        email: Optional[str] = None,
        display_name: Optional[str] = None,
        raw_claims: Optional[Dict[str, Any]] = None,
    ) -> EndUserIdentity:
        """
        Create a new end user identity.
        """
        identity = EndUserIdentity(
            nano_id=nanoid_generate(),
            tenant_id=tenant_id,
            end_user_id=end_user_id,
            auth_provider_id=auth_provider_id,
            issuer_url=issuer_url,
            subject=subject,
            email=email,
            display_name=display_name,
            raw_claims=raw_claims or {},
            last_seen_at=datetime.now(timezone.utc),
        )
        self.db.add(identity)
        self.db.flush()
        return identity

    def update_last_seen(
        self,
        identity: EndUserIdentity,
        email: Optional[str] = None,
        display_name: Optional[str] = None,
        raw_claims: Optional[Dict[str, Any]] = None,
    ) -> EndUserIdentity:
        """
        Update an identity's last_seen_at and optionally other fields.
        """
        identity.last_seen_at = datetime.now(timezone.utc)
        identity.updated_at = datetime.now(timezone.utc)
        if email is not None:
            identity.email = email
        if display_name is not None:
            identity.display_name = display_name
        if raw_claims is not None:
            identity.raw_claims = raw_claims
        self.db.flush()
        return identity
