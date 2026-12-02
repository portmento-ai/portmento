"""
Service for upserting end users and their identities.
"""

from typing import Any, Dict, Optional, Tuple
from sqlalchemy.orm import Session

from models.auth_models import EndUser, EndUserIdentity
from repositories.end_user_repository import EndUserRepository
from repositories.end_user_identity_repository import EndUserIdentityRepository


def upsert_user_and_identity(
    db: Session,
    tenant_id: int,
    auth_provider_id: int,
    issuer_url: str,
    subject: str,
    email: Optional[str] = None,
    full_name: Optional[str] = None,
    raw_claims: Optional[Dict[str, Any]] = None,
) -> Tuple[EndUser, EndUserIdentity]:
    """
    Upsert an end user and their identity based on JWT claims.

    This function:
    1. Checks if an identity already exists for this (tenant, issuer, subject)
    2. If yes, updates the identity and associated end user
    3. If no, creates a new end user and identity

    Args:
        db: Database session.
        tenant_id: The tenant ID.
        auth_provider_id: The auth provider ID that validated the JWT.
        issuer_url: The JWT issuer URL.
        subject: The JWT subject claim.
        email: Optional email from JWT.
        full_name: Optional name from JWT.
        raw_claims: Optional raw JWT claims to store.

    Returns:
        Tuple of (EndUser, EndUserIdentity).
    """
    end_user_repo = EndUserRepository(db)
    identity_repo = EndUserIdentityRepository(db)

    # TODO get this from a cache
    # Check if identity already exists
    existing_identity = identity_repo.get_by_subject_and_issuer(
        tenant_id=tenant_id,
        issuer_url=issuer_url,
        subject=subject,
    )

    if existing_identity:
        # Update the existing identity's last_seen and potentially other fields
        identity = identity_repo.update_last_seen(
            identity=existing_identity,
            email=email,
            display_name=full_name,
            raw_claims=raw_claims,
        )

        # Get and potentially update the associated end user
        end_user = end_user_repo.get_by_id(identity.end_user_id)

        # Update end user info if we have newer data
        if email or full_name:
            end_user = end_user_repo.update(
                end_user=end_user,
                email=email if email else None,
                full_name=full_name if full_name else None,
            )

        return end_user, identity

    # No existing identity - need to create new end user and identity
    # First, check if we can link to an existing end user by email
    end_user = None
    if email:
        end_user = end_user_repo.get_by_tenant_and_email(tenant_id, email)

    if not end_user:
        # Create a new end user
        end_user = end_user_repo.create(
            tenant_id=tenant_id,
            email=email,
            full_name=full_name,
        )

    # Create the identity linked to the end user
    identity = identity_repo.create(
        tenant_id=tenant_id,
        end_user_id=end_user.id,
        auth_provider_id=auth_provider_id,
        issuer_url=issuer_url,
        subject=subject,
        email=email,
        display_name=full_name,
        raw_claims=raw_claims,
    )

    return end_user, identity
