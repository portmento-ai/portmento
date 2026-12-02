from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.orm import Session

from models.auth_models import TenantPublishableKey


class PublishableKeyRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_active_by_key(self, publishable_key: str) -> Optional[TenantPublishableKey]:
        """
        Fetch an active publishable key by its key value.
        Checks that the key is active and not expired.
        """
        now = datetime.now(timezone.utc)
        return (
            self.db.query(TenantPublishableKey)
            .filter(
                TenantPublishableKey.publishable_key == publishable_key,
                TenantPublishableKey.is_active == True,
            )
            .filter(
                (TenantPublishableKey.expires_at == None) |
                (TenantPublishableKey.expires_at > now)
            )
            .first()
        )

    def update_last_used(self, key_id: int) -> None:
        """
        Update the last_used_at timestamp for a publishable key.
        """
        self.db.query(TenantPublishableKey).filter(
            TenantPublishableKey.id == key_id
        ).update({"last_used_at": datetime.now(timezone.utc)})

    def get_by_id(self, key_id: int) -> Optional[TenantPublishableKey]:
        """
        Fetch a publishable key by its internal ID.
        """
        return (
            self.db.query(TenantPublishableKey)
            .filter(TenantPublishableKey.id == key_id)
            .first()
        )
