from sqlalchemy import (
    Column, Boolean, Integer, Text, DateTime, ForeignKey, ARRAY
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import declarative_base, relationship
from sqlalchemy.sql import func

Base = declarative_base()


class Tenant(Base):
    __tablename__ = "tenants"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False, unique=True)

    name = Column(Text, nullable=False)
    slug = Column(Text, nullable=False, unique=True)

    is_active = Column(Boolean, nullable=False, default=True)

    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)

    email = Column(Text, nullable=False)
    full_name = Column(Text, nullable=True)
    role = Column(Text, nullable=False, default="member")

    is_active = Column(Boolean, nullable=False, default=True)

    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)


class ToolDefinition(Base):
    __tablename__ = "tool_definitions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False)
    tenant_id = Column(Integer, nullable=False)

    name = Column(Text, nullable=False)
    display_name = Column(Text, nullable=False)
    running_label = Column(Text, nullable=True)
    description = Column(Text, nullable=False)
    categories = Column(ARRAY(Text), nullable=False, default=list)

    input_schema = Column(JSONB, nullable=False)
    output_schema = Column(JSONB, nullable=True)
    upstream_schema = Column(JSONB, nullable=True)
    mapping_schema = Column(JSONB, nullable=True)

    effect = Column(Text, nullable=False, default="read")
    confirmation_policy = Column(Text, nullable=False, default="high_risk")

    is_active = Column(Boolean, nullable=False, default=True)
    is_deleted = Column(Boolean, nullable=False, default=False)
    github_ref = Column(Text, nullable=True)
    version = Column(Integer, nullable=False, default=1)

    created_by = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)

    bindings = relationship("ToolBindings", back_populates="tool_definition")


class IntegrationConnection(Base):
    __tablename__ = "integration_connections"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False)
    tenant_id = Column(Integer, nullable=False)

    name = Column(Text, nullable=False)

    # Connection type determines execution strategy: 'http' | 'mcp' | 'sql'
    connection_type = Column(Text, nullable=False, default="http")

    # Type-specific configuration (for MCP: server command, args; for SQL: connection string, etc.)
    config = Column(JSONB, nullable=False, default=dict)

    # HTTP-specific fields (used when connection_type='http')
    base_url = Column(Text, nullable=True)
    auth_mode = Column(Text, nullable=False, default="passthrough_bearer")
    api_key = Column(Text, nullable=True)
    api_key_param_name = Column(Text, nullable=True)
    auth_header_name = Column(Text, nullable=False, default="Authorization")
    auth_prefix = Column(Text, nullable=False, default="Bearer")
    default_headers = Column(JSONB, nullable=False, default=dict)
    default_timeout_ms = Column(Integer, nullable=False, default=30000)

    is_active = Column(Boolean, nullable=False, default=True)
    created_by = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)

    bindings = relationship("ToolBindings", back_populates="integration_connection")


class ToolBindings(Base):
    __tablename__ = "tool_bindings"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False)
    tenant_id = Column(Integer, nullable=False)

    tool_definition_id = Column(Integer, ForeignKey("tool_definitions.id"), nullable=False)
    integration_connection_id = Column(Integer, ForeignKey("integration_connections.id"), nullable=False)

    # HTTP-specific fields (used when connection.connection_type='http')
    http_method = Column(Text, nullable=True)
    path_template = Column(Text, nullable=True)

    # MCP-specific fields (used when connection.connection_type='mcp')
    mcp_tool_name = Column(Text, nullable=True)

    # SQL-specific fields (used when connection.connection_type='sql')
    sql_query = Column(Text, nullable=True)

    timeout_ms = Column(Integer, nullable=True)

    is_active = Column(Boolean, nullable=False, default=True)
    version = Column(Integer, nullable=False, default=1)
    created_by = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)

    tool_definition = relationship("ToolDefinition", back_populates="bindings")
    integration_connection = relationship("IntegrationConnection", back_populates="bindings")


class Agent(Base):
    __tablename__ = "agents"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)

    name = Column(Text, nullable=False)
    description = Column(Text, nullable=True)
    system_prompt = Column(Text, nullable=False)

    model = Column(Text, nullable=True)
    model_provider = Column(Text, nullable=True)
    seed = Column(Integer, nullable=True)

    is_active = Column(Boolean, nullable=False, default=True)
    version = Column(Integer, nullable=False, default=1)
    github_ref = Column(Text, nullable=True)

    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)


class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)

    name = Column(Text, nullable=False)
    description = Column(Text, nullable=True)
    content = Column(Text, nullable=False)
    content_type = Column(Text, nullable=False, default="text/markdown")

    enforce_allowed_tools = Column(Boolean, nullable=False, default=False)
    is_active = Column(Boolean, nullable=False, default=True)
    version = Column(Integer, nullable=False, default=1)
    github_ref = Column(Text, nullable=True)

    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)


class ToolRun(Base):
    __tablename__ = "tool_runs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nano_id = Column(Text, nullable=False)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)

    admin_user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    end_user_id = Column(Integer, ForeignKey("end_users.id", ondelete="SET NULL"), nullable=True)
    tenant_publishable_key_id = Column(Integer, ForeignKey("tenant_publishable_keys.id", ondelete="SET NULL"), nullable=True)
    auth_provider_id = Column(Integer, ForeignKey("tenant_auth_providers.id", ondelete="SET NULL"), nullable=True)
    session_id = Column(Integer, nullable=True)
    agent_id = Column(Integer, nullable=True)

    tool_definition_id = Column(Integer, ForeignKey("tool_definitions.id", ondelete="RESTRICT"), nullable=False)
    tool_binding_id = Column(Integer, ForeignKey("tool_bindings.id", ondelete="SET NULL"), nullable=True)

    tool_name = Column(Text, nullable=False)
    tool_definition_version = Column(Integer, nullable=False)
    tool_binding_version = Column(Integer, nullable=True)

    status = Column(Text, nullable=False)

    started_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    finished_at = Column(DateTime(timezone=True), nullable=True)
    latency_ms = Column(Integer, nullable=True)

    request_payload = Column(JSONB, nullable=True)
    response_payload = Column(JSONB, nullable=True)
    error_code = Column(Text, nullable=True)
    error_message = Column(Text, nullable=True)

    trace_id = Column(Text, nullable=True)
    correlation_id = Column(Text, nullable=True)
