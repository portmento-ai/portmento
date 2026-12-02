from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.orm import Session
from nanoid import generate as nanoid_generate

from models.auth_models import EndUser


class EndUserRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, user_id: int) -> Optional[EndUser]:
        """
        Fetch an end user by their internal ID.
        """
        return self.db.query(EndUser).filter(EndUser.id == user_id).first()

    def get_by_nano_id(self, nano_id: str) -> Optional[EndUser]:
        """
        Fetch an end user by their nano_id.
        """
        return self.db.query(EndUser).filter(EndUser.nano_id == nano_id).first()

    def get_by_tenant_and_email(self, tenant_id: int, email: str) -> Optional[EndUser]:
        """
        Fetch an end user by tenant_id and email.
        """
        return (
            self.db.query(EndUser)
            .filter(
                EndUser.tenant_id == tenant_id,
                EndUser.email == email,
            )
            .first()
        )

    def create(self, tenant_id: int, email: Optional[str] = None, full_name: Optional[str] = None) -> EndUser:
        """
        Create a new end user.
        """
        end_user = EndUser(
            nano_id=nanoid_generate(),
            tenant_id=tenant_id,
            email=email,
            full_name=full_name,
        )
        self.db.add(end_user)
        self.db.flush()
        return end_user

    def update(self, end_user: EndUser, email: Optional[str] = None, full_name: Optional[str] = None) -> EndUser:
        """
        Update an existing end user's email and/or full_name.
        """
        if email is not None:
            end_user.email = email
        if full_name is not None:
            end_user.full_name = full_name
        end_user.updated_at = datetime.now(timezone.utc)
        self.db.flush()
        return end_user
