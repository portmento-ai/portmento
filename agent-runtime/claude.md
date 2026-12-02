# Bridge - Multi-Tenant AI Agent Platform

## Overview

Bridge is a multi-tenant platform for running AI agents with dynamic tool loading. It uses the **Agno** framework for agent orchestration and supports rendering UI responses via a custom A2UI protocol.

## Tech Stack

- **Python 3.11+**
- **FastAPI** - Web framework
- **Agno** - AI agent framework (OpenAI-powered agents)
- **SQLAlchemy** - ORM for PostgreSQL
- **PostgreSQL** - Primary database
- **python-jose** - JWT validation
- **httpx** - Async HTTP client

## Project Structure

```
bridge/
├── main.py                    # Agno AGUI server (production entry point)
├── main-custom-fastapi.py     # Custom FastAPI server with SSE streaming
├── adapters/
│   └── agno_toolkit.py        # Converts DB tools to Agno Functions
├── auth/                      # Multi-tenant JWT authentication
│   ├── context.py             # AuthContext dataclass + contextvars
│   ├── dependencies.py        # FastAPI auth dependency
│   ├── exceptions.py          # Auth HTTP exceptions (401/400)
│   ├── jwks_client.py         # Async JWKS fetcher with TTL cache
│   ├── jwt_validator.py       # JWT validation against auth providers
│   └── user_service.py        # End user upsert logic
├── database/
│   ├── connection.py          # SQLAlchemy engine + session factories
│   └── schema.sql             # Full database schema
├── middleware/
│   └── header_capture.py      # Captures X-* headers for passthrough
├── models/
│   ├── models.py              # Core models (Tenant, Tool*, Integration*)
│   └── auth_models.py         # Auth models (PublishableKey, AuthProvider, EndUser)
├── repositories/              # Data access layer (one per model)
├── services/
│   └── ToolService.py         # Tool loading, execution, and logging
├── shared/
│   └── request_context.py     # contextvars for request-scoped data
├── loaders/
│   └── ui_components.py       # A2UI prompt loading
└── ui_examples/
    └── moveit_ui_examples.py  # A2UI component examples
```

## Key Concepts

### Multi-Tenant Architecture

- **Tenants** own tools, connections, and auth providers
- **Publishable Keys** (`Portmento-Key` header) identify the tenant
- **Auth Providers** configure OIDC/JWT issuers per tenant
- **End Users** are external users from the tenant's customer app

### Authentication Flow

1. Extract `Portmento-Key` header → lookup tenant
2. Extract `Authorization: Bearer <jwt>` header
3. Match JWT issuer to tenant's auth providers
4. Validate JWT via JWKS
5. Upsert end user and identity
6. Set `AuthContext` in contextvars for request scope

### Tool System

Tools are defined in the database and loaded dynamically per-tenant:

- **ToolDefinition** - Name, description, JSON Schema for inputs
- **IntegrationConnection** - HTTP base URL, auth mode, headers
- **ToolBindings** - Links tool to connection with HTTP method/path
- **ToolRun** - Audit log of every tool execution

### ToolService Pattern

```python
tool_service = ToolService(db, bearer_token=auth_context.bearer_token)
resolved_tools = tool_service.load_tools_by_nano_id(tenant_nano_id)
# Each ResolvedTool has: name, description, input_schema, execute(async)
```

The `execute` function handles HTTP requests with:
- Path template substitution: `/orders/{uuid}` → `/orders/abc123`
- Passthrough bearer token for downstream API auth
- Header forwarding (X-Company-Id, X-User-Id, etc.)
- Request/response logging to `tool_runs` table

### A2UI Protocol

Agents output structured UI in fenced code blocks:

```
```a2ui
[
  { "beginRendering": { "surfaceId": "default", ... } },
  { "surfaceUpdate": { "surfaceId": "default", "components": [...] } },
  { "dataModelUpdate": { "surfaceId": "default", "path": "/", "contents": [...] } }
]
```
```

Components: Text, Card, Row, Column, List, Button

## Database

PostgreSQL with these core tables:

| Table | Purpose |
|-------|---------|
| `tenants` | Multi-tenant isolation |
| `tenant_publishable_keys` | API keys for tenant identification |
| `tenant_auth_providers` | OIDC/JWT configuration per tenant |
| `end_users` | External users from tenant's app |
| `end_user_identities` | Links users to auth providers (sub/iss) |
| `tool_definitions` | Tool metadata and input schema |
| `integration_connections` | HTTP endpoints and auth config |
| `tool_bindings` | Links tools to integrations |
| `tool_runs` | Execution audit log |

## Running the Application

```bash
# Activate virtual environment
source .venv/bin/activate

# Run with Agno AGUI server (production)
python main.py

# Run with custom FastAPI server (development/SSE streaming)
uvicorn api.main:app --reload --port 8000
```

## Environment Variables

Create `.env` file:

```
OPENAI_API_KEY=sk-...
DATABASE_URL=postgresql://app:default@localhost:5432/bridge
```

## Code Conventions

### Repositories

- One repository per model in `repositories/`
- Constructor takes `db: Session`
- Methods return `Optional[Model]` or `List[Model]`
- Use `flush()` instead of `commit()` for transaction control

### Context Variables

Two context systems for request-scoped data:

1. **AuthContext** (`auth/context.py`) - Authenticated user info
2. **Request Headers** (`shared/request_context.py`) - Passthrough headers

### Type Hints

- Use type hints for all function signatures
- Use `Optional[T]` for nullable values
- Import types from `typing` module

### Async Patterns

- Tool execution is async (`async def execute(**kwargs)`)
- Use `httpx.AsyncClient` for HTTP requests
- JWKS fetching uses async with locks to prevent thundering herd

## Testing Auth Flow

```bash
curl -X POST http://localhost:8000/v1/playground/agent/run \
  -H "Portmento-Key: pk_live_xxx" \
  -H "Authorization: Bearer eyJhbG..." \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello"}'
```
