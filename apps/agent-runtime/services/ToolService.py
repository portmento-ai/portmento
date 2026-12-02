import logging
import re
import httpx
import jsonschema
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Awaitable, Callable, Dict, List, Optional
from nanoid import generate as nanoid_generate
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)

from models.models import Tenant, ToolDefinition, ToolBindings, IntegrationConnection, ToolRun
from repositories.tenant_repository import TenantRepository
from repositories.tool_definition_repository import ToolDefinitionRepository
from repositories.integration_connection_repository import IntegrationConnectionRepository
from repositories.tool_implementation_repository import ToolBindingsRepository
from repositories.tool_run_repository import ToolRunRepository
from shared.request_context import get_request_headers
from auth.context import get_auth_context


@dataclass
class ToolSpec:
    """Serializable tool spec — safe to cache, contains no DB/session objects."""
    # Tool definition fields
    tool_def_id: int
    tenant_id: int
    tool_def_version: int
    name: str
    display_name: str
    running_label: Optional[str]
    description: str
    input_schema: Dict[str, Any]
    upstream_schema: Optional[Dict[str, Any]]
    mapping_schema: Optional[Dict[str, Any]]
    # Binding fields
    binding_id: int
    binding_version: int
    http_method: Optional[str]
    path_template: Optional[str]
    timeout_ms: Optional[int]
    # Connection fields
    base_url: Optional[str]
    auth_mode: str
    api_key: Optional[str]
    api_key_param_name: Optional[str]
    auth_header_name: str
    auth_prefix: str
    default_headers: Dict[str, Any]
    default_timeout_ms: int


@dataclass
class ResolvedTool:
    """SDK-agnostic representation of a callable tool."""
    name: str
    description: str
    input_schema: Dict[str, Any]
    execute: Callable[..., Awaitable[Any]]  # Accepts **kwargs


class ToolService:
    """
    SDK-agnostic service for loading tools from the database,
    resolving implementations, executing requests, and logging runs.
    """

    def __init__(self, db: Session, bearer_token: Optional[str] = None) -> None:
        self.db: Session = db
        # Use provided bearer_token, or fall back to auth context if available
        if bearer_token:
            self.bearer_token: Optional[str] = bearer_token
        else:
            ctx = get_auth_context()
            self.bearer_token = ctx.bearer_token if ctx else None
        self.tenant_repo: TenantRepository = TenantRepository(db)
        self.tool_def_repo: ToolDefinitionRepository = ToolDefinitionRepository(db)
        self.integration_repo: IntegrationConnectionRepository = IntegrationConnectionRepository(db)
        self.bindings_repo: ToolBindingsRepository = ToolBindingsRepository(db)
        self.run_repo: ToolRunRepository = ToolRunRepository(db)

    def load_tools_by_nano_id(self, tenant_nano_id: str) -> List[ResolvedTool]:
        """
        Load active tools for a tenant by nano_id and return them as ResolvedTool instances.

        Args:
            tenant_nano_id: The tenant nano_id to load tools for.

        Returns:
            List of ResolvedTool instances ready for execution.

        Raises:
            ValueError: If tenant not found.
        """
        tenant: Optional[Tenant] = self.tenant_repo.get_by_nano_id(tenant_nano_id)
        if not tenant:
            raise ValueError(f"Tenant not found: {tenant_nano_id}")
        return self.load_tools(tenant.id)

    def load_tool_specs_by_nano_id(self, tenant_nano_id: str) -> List[ToolSpec]:
        tenant: Optional[Tenant] = self.tenant_repo.get_by_nano_id(tenant_nano_id)
        if not tenant:
            raise ValueError(f"Tenant not found: {tenant_nano_id}")
        return self.load_tool_specs(tenant.id)

    def load_tool_specs(self, tenant_id: int) -> List[ToolSpec]:
        """
        Load active tool specs for a tenant. Returns plain data with no DB objects —
        safe to cache across requests.
        """
        tool_defs: List[ToolDefinition] = self.tool_def_repo.get_active_tools(tenant_id)
        specs: List[ToolSpec] = []

        for tool_def in tool_defs:
            binding: Optional[ToolBindings] = self.bindings_repo.get_active_for_tool(tool_def.id)
            if not binding:
                logger.warning(
                    "Tool '%s' (id=%s) has no active binding — skipping",
                    tool_def.name, tool_def.id
                )
                continue

            connection: Optional[IntegrationConnection] = self.integration_repo.get_by_id(
                binding.integration_connection_id
            )
            if not connection:
                logger.warning(
                    "Tool '%s' (id=%s) binding points to missing connection (id=%s) — skipping",
                    tool_def.name, tool_def.id, binding.integration_connection_id
                )
                continue

            specs.append(ToolSpec(
                tool_def_id=tool_def.id,
                tenant_id=tool_def.tenant_id,
                tool_def_version=tool_def.version,
                name=tool_def.name,
                display_name=tool_def.display_name,
                running_label=tool_def.running_label,
                description=tool_def.description,
                input_schema=tool_def.input_schema,
                upstream_schema=tool_def.upstream_schema,
                mapping_schema=tool_def.mapping_schema,
                binding_id=binding.id,
                binding_version=binding.version,
                http_method=binding.http_method,
                path_template=binding.path_template,
                timeout_ms=binding.timeout_ms,
                base_url=connection.base_url,
                auth_mode=connection.auth_mode,
                api_key=connection.api_key,
                api_key_param_name=connection.api_key_param_name,
                auth_header_name=connection.auth_header_name,
                auth_prefix=connection.auth_prefix,
                default_headers=dict(connection.default_headers or {}),
                default_timeout_ms=connection.default_timeout_ms,
            ))

        return specs

    def build_resolved_tools_from_specs(self, specs: List[ToolSpec]) -> List[ResolvedTool]:
        """
        Build ResolvedTool instances from cached specs. Executors are created fresh
        each call (they capture the per-request bearer_token).
        """
        return [
            ResolvedTool(
                name=spec.name,
                description=spec.description,
                input_schema=spec.input_schema,
                execute=self._create_executor_from_spec(spec),
            )
            for spec in specs
        ]

    def load_tools(self, tenant_id: int) -> List[ResolvedTool]:
        """Load active tools for a tenant and return them as ResolvedTool instances."""
        return self.build_resolved_tools_from_specs(self.load_tool_specs(tenant_id))

    def _create_executor_from_spec(self, spec: ToolSpec) -> Callable[..., Awaitable[Any]]:
        """Create an async executor from a cached ToolSpec."""

        async def execute(**kwargs: Any) -> Any:
            inputs: Dict[str, Any] = kwargs
            started_at: datetime = datetime.now(timezone.utc)
            tool_run = ToolRun(
                nano_id=nanoid_generate(),
                tenant_id=spec.tenant_id,
                tool_definition_id=spec.tool_def_id,
                tool_binding_id=spec.binding_id,
                tool_name=spec.name,
                tool_definition_version=spec.tool_def_version,
                tool_binding_version=spec.binding_version,
                status="started",
                started_at=started_at,
                request_payload=inputs,
            )
            self.run_repo.create(tool_run)
            self.db.commit()

            try:
                result: Any = await self._execute_http_from_spec(inputs, spec)
                result = self._validate_and_map(result, spec.upstream_schema, spec.mapping_schema)

                finished_at: datetime = datetime.now(timezone.utc)
                tool_run.status = "succeeded"
                tool_run.finished_at = finished_at
                tool_run.latency_ms = int((finished_at - started_at).total_seconds() * 1000)
                tool_run.response_payload = result
                self.db.commit()

                return result
            except Exception as e:
                finished_at = datetime.now(timezone.utc)
                tool_run.status = "failed"
                tool_run.finished_at = finished_at
                tool_run.latency_ms = int((finished_at - started_at).total_seconds() * 1000)
                tool_run.error_message = str(e)
                self.db.commit()
                raise

        return execute

    def _create_executor(
        self,
        tool_def: ToolDefinition,
        binding: ToolBindings,
        connection: IntegrationConnection,
    ) -> Callable[..., Awaitable[Any]]:
        """
        Create an async executor function for the tool.

        Args:
            tool_def: The tool definition.
            binding: The tool binding.
            connection: The integration connection.

        Returns:
            An async callable that executes the tool.
        """

        async def execute(**kwargs: Any) -> Any:
            # Agno calls with keyword arguments, so we capture them as kwargs
            inputs: Dict[str, Any] = kwargs
            started_at: datetime = datetime.now(timezone.utc)
            tool_run = ToolRun(
                nano_id=nanoid_generate(),
                tenant_id=tool_def.tenant_id,
                tool_definition_id=tool_def.id,
                tool_binding_id=binding.id,
                tool_name=tool_def.name,
                tool_definition_version=tool_def.version,
                tool_binding_version=binding.version,
                status="started",
                started_at=started_at,
                request_payload=inputs,
            )
            self.run_repo.create(tool_run)
            self.db.commit()

            try:
                result: Any = await self._execute_by_connection_type(inputs, binding, connection)
                result = self._validate_and_map(result, tool_def.upstream_schema, tool_def.mapping_schema)

                finished_at: datetime = datetime.now(timezone.utc)
                tool_run.status = "succeeded"
                tool_run.finished_at = finished_at
                tool_run.latency_ms = int((finished_at - started_at).total_seconds() * 1000)
                tool_run.response_payload = result
                self.db.commit()

                return result
            except Exception as e:
                finished_at = datetime.now(timezone.utc)
                tool_run.status = "failed"
                tool_run.finished_at = finished_at
                tool_run.latency_ms = int((finished_at - started_at).total_seconds() * 1000)
                tool_run.error_message = str(e)
                self.db.commit()
                raise

        return execute

    async def _execute_by_connection_type(
        self,
        inputs: Dict[str, Any],
        binding: ToolBindings,
        connection: IntegrationConnection,
    ) -> Any:
        """
        Route execution based on connection type.

        Args:
            inputs: The tool inputs from the LLM.
            binding: The tool binding.
            connection: The integration connection.

        Returns:
            The result of the tool execution.

        Raises:
            ValueError: If the connection type is not supported.
        """
        connection_type: str = connection.connection_type

        if connection_type == "http":
            return await self._execute_http(inputs, binding, connection)
        elif connection_type == "mcp":
            raise NotImplementedError("MCP connection type not yet implemented")
        elif connection_type == "sql":
            raise NotImplementedError("SQL connection type not yet implemented")
        else:
            raise ValueError(f"Unsupported connection type: {connection_type}")

    async def _execute_http(
        self,
        inputs: Dict[str, Any],
        binding: ToolBindings,
        connection: IntegrationConnection,
    ) -> Any:
        """
        Execute an HTTP request.

        Args:
            inputs: The tool inputs from the LLM.
            binding: The tool binding with HTTP-specific fields.
            connection: The integration connection with HTTP config.

        Returns:
            The JSON response from the HTTP request.

        Raises:
            ValueError: If the HTTP method is not GET (v0 limitation).
            httpx.HTTPStatusError: If the HTTP request fails.
        """
        http_method: str = (binding.http_method or "GET").upper()

        path_template: Optional[str] = binding.path_template
        if not path_template:
            raise ValueError("path_template is required for HTTP connections")

        base_url: Optional[str] = connection.base_url
        if not base_url:
            raise ValueError("base_url is required for HTTP connections")

        path: str = self._render_path_template(path_template, inputs)
        url: str = f"{base_url.rstrip('/')}/{path.lstrip('/')}"

        # Build headers: start with connection defaults, then apply binding overrides
        headers: Dict[str, str] = dict(connection.default_headers or {})

        # Add passthrough headers from the incoming request
        passthrough_headers: Dict[str, str] = get_request_headers()
        headers.update(passthrough_headers)

        # Add auth based on auth_mode
        query_params: Dict[str, Any] = dict(inputs)
        if connection.auth_mode == "passthrough_bearer" and self.bearer_token:
            headers[connection.auth_header_name] = f"{connection.auth_prefix} {self.bearer_token}"
        elif connection.auth_mode == "static_api_key" and connection.api_key:
            if connection.api_key_param_name:
                query_params[connection.api_key_param_name] = connection.api_key
            else:
                headers[connection.auth_header_name] = f"{connection.auth_prefix} {connection.api_key}"

        # Determine timeout
        timeout_ms: int = binding.timeout_ms or connection.default_timeout_ms
        timeout_seconds: float = timeout_ms / 1000.0

        async with httpx.AsyncClient(timeout=timeout_seconds) as client:
            if http_method == "GET":
                response: httpx.Response = await client.get(url, params=query_params, headers=headers)
            elif http_method == "POST":
                response = await client.post(url, json=inputs, headers=headers)
            elif http_method == "PUT":
                response = await client.put(url, json=inputs, headers=headers)
            elif http_method == "PATCH":
                response = await client.patch(url, json=inputs, headers=headers)
            else:
                raise ValueError(f"Unsupported HTTP method: {http_method}")
            if response.is_error:
                try:
                    body = response.json()
                except Exception:
                    body = response.text
                return {"error": True, "status": response.status_code, "detail": body}
            return response.json()

    async def _execute_http_from_spec(self, inputs: Dict[str, Any], spec: ToolSpec) -> Any:
        """Execute an HTTP request using a cached ToolSpec."""
        http_method: str = (spec.http_method or "GET").upper()
        if not spec.path_template:
            raise ValueError("path_template is required for HTTP connections")
        if not spec.base_url:
            raise ValueError("base_url is required for HTTP connections")

        path: str = self._render_path_template(spec.path_template, inputs)
        url: str = f"{spec.base_url.rstrip('/')}/{path.lstrip('/')}"

        headers: Dict[str, str] = dict(spec.default_headers)
        headers.update(get_request_headers())

        logger.info("Headers: %s", headers)

        query_params: Dict[str, Any] = dict(inputs)
        if spec.auth_mode == "passthrough_bearer" and self.bearer_token:
            headers[spec.auth_header_name] = f"{spec.auth_prefix} {self.bearer_token}"
        elif spec.auth_mode == "static_api_key" and spec.api_key:
            if spec.api_key_param_name:
                query_params[spec.api_key_param_name] = spec.api_key
            else:
                headers[spec.auth_header_name] = f"{spec.auth_prefix} {spec.api_key}"

        timeout_seconds: float = (spec.timeout_ms or spec.default_timeout_ms) / 1000.0

        async with httpx.AsyncClient(timeout=timeout_seconds) as client:
            # Build auth query params (e.g. API key) separately from inputs
            auth_params = {k: v for k, v in query_params.items() if k not in inputs}

            if http_method == "GET":
                response: httpx.Response = await client.get(url, params=query_params, headers=headers)
            elif http_method == "POST":
                response = await client.post(url, params=auth_params, json=inputs, headers=headers)
            elif http_method == "PUT":
                response = await client.put(url, params=auth_params, json=inputs, headers=headers)
            elif http_method == "PATCH":
                response = await client.patch(url, params=auth_params, json=inputs, headers=headers)
            elif http_method == "DELETE":
                response = await client.delete(url, params=auth_params, headers=headers)
            else:
                raise ValueError(f"Unsupported HTTP method: {http_method}")
            if response.is_error:
                logger.warning(
                    "API call failed for tool '%s': status=%s url=%s headers=%s body=%s",
                    spec.name, response.status_code, url, dict(headers), response.text,
                )
                try:
                    body = response.json()
                except Exception:
                    body = response.text
                return {"error": True, "status": response.status_code, "detail": body}
            return response.json()

    def _validate_and_map(
        self,
        result: Any,
        upstream_schema: Optional[Dict[str, Any]],
        mapping_schema: Optional[Dict[str, Any]],
    ) -> Any:
        """
        Validate result against upstream_schema, then apply mapping_schema.

        upstream_schema: JSON Schema the raw response must satisfy.
        mapping_schema: Dict of { output_key: "dot.notation.path" } to reshape the response.

        Raises:
            ValueError: If the response does not match upstream_schema.
        """
        if upstream_schema:
            try:
                jsonschema.validate(instance=result, schema=upstream_schema)
            except jsonschema.ValidationError as e:
                raise ValueError(f"Upstream response failed schema validation: {e.message}") from e

        if mapping_schema:
            mapped: Dict[str, Any] = {}
            for output_key, source_path in mapping_schema.items():
                mapped[output_key] = self._extract_path(result, source_path)
            return mapped

        return result

    def _extract_path(self, data: Any, path: str) -> Any:
        """
        Extract a value from nested dicts using dot notation (e.g. 'customer.name').
        Returns None if any segment is missing.
        """
        for segment in path.split("."):
            if not isinstance(data, dict):
                return None
            data = data.get(segment)
        return data

    def _render_path_template(self, template: str, inputs: Dict[str, Any]) -> str:
        """
        Simple {field} substitution in path_template.

        Args:
            template: The path template with placeholders like {uuid}.
            inputs: The input values to substitute.

        Returns:
            The rendered path with placeholders replaced.
        """
        def replace_match(match: re.Match[str]) -> str:
            key: str = match.group(1)
            # Support both {field} and {input.field} formats
            if key.startswith("input."):
                key = key[6:]  # Remove 'input.' prefix
            if key in inputs:
                return str(inputs[key])
            return match.group(0)  # Leave unchanged if not found

        return re.sub(r'\{([^}]+)\}', replace_match, template)
