from sqlalchemy import (
    Column, Boolean, Integer, Text, DateTime, ForeignKey, ARRAY
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from models.models import Base


class TenantPublishableKey(Base):
    __tablename__ = "tenant_publishable_keys"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False, unique=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)

    publishable_key = Column(Text, nullable=False, unique=True)

    name = Column(Text, nullable=True)
    environment = Column(Text, nullable=False, default="prod")

    is_active = Column(Boolean, nullable=False, default=True)
    expires_at = Column(DateTime(timezone=True), nullable=True)
    last_used_at = Column(DateTime(timezone=True), nullable=True)

    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=True)

    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)

    tenant = relationship("Tenant", backref="publishable_keys")
    agent = relationship("Agent")


class TenantAuthProvider(Base):
    __tablename__ = "tenant_auth_providers"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False, unique=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)

    name = Column(Text, nullable=False)

    provider_type = Column(Text, nullable=False, default="oidc")

    issuer_url = Column(Text, nullable=False)
    jwks_url = Column(Text, nullable=True)
    audience = Column(Text, nullable=True)

    authorized_algs = Column(ARRAY(Text), nullable=False, default=["RS256"])

    subject_claim = Column(Text, nullable=False, default="sub")
    email_claim = Column(Text, nullable=False, default="email")
    name_claim = Column(Text, nullable=False, default="name")

    tenant_claim = Column(Text, nullable=True)
    tenant_claim_value = Column(Text, nullable=True)

    is_active = Column(Boolean, nullable=False, default=True)

    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)

    tenant = relationship("Tenant", backref="auth_providers")


class EndUser(Base):
    __tablename__ = "end_users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False, unique=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)

    email = Column(Text, nullable=True)
    full_name = Column(Text, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)

    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)

    tenant = relationship("Tenant", backref="end_users")
    identities = relationship("EndUserIdentity", back_populates="end_user")


class EndUserIdentity(Base):
    __tablename__ = "end_user_identities"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False, unique=True)

    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    end_user_id = Column(Integer, ForeignKey("end_users.id", ondelete="CASCADE"), nullable=False)

    auth_provider_id = Column(Integer, ForeignKey("tenant_auth_providers.id", ondelete="SET NULL"), nullable=True)

    issuer_url = Column(Text, nullable=False)
    subject = Column(Text, nullable=False)
    email = Column(Text, nullable=True)
    display_name = Column(Text, nullable=True)
    raw_claims = Column(JSONB, nullable=False, default=dict)

    is_active = Column(Boolean, nullable=False, default=True)
    last_seen_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)

    tenant = relationship("Tenant")
    end_user = relationship("EndUser", back_populates="identities")
    auth_provider = relationship("TenantAuthProvider")
