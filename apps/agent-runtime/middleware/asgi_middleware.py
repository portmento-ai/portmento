import logging
from typing import Dict

from starlette.responses import Response

logger = logging.getLogger(__name__)

from auth import set_auth_context, InvalidPublishableKeyError, InvalidTokenError, AuthContext
from auth.context import clear_auth_context
from auth.exceptions import MissingAuthHeaderError, NoAuthProviderError, AuthProviderMismatchError, NoAgentConfiguredError
from auth.jwt_validator import get_issuer_from_token, validate_jwt, extract_claims
from auth.user_service import upsert_user_and_identity
from database import get_db_context
from config.config import SKIP_AUTH_PATHS, parse_headers, PUBLISHABLE_KEY_HEADER
from repositories import TenantRepository
from repositories.agent_repository import AgentRepository
from repositories.auth_provider_repository import AuthProviderRepository
from repositories.publishable_key_repository import PublishableKeyRepository


class AuthASGIMiddleware:
    """
    Pure ASGI middleware for multi-tenant authentication.
    Properly handles streaming responses by clearing auth context
    only after the final response body chunk is sent.
    """

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        # Only handle HTTP requests
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        # Get path and check if we should skip auth
        path = scope.get("path", "")
        method = scope.get("method", "")
        if path in SKIP_AUTH_PATHS or method == "OPTIONS":
            await self.app(scope, receive, send)
            return

        # Parse headers from scope
        raw_headers = scope.get("headers", [])
        headers = parse_headers(raw_headers)

        # Track whether we've set auth context and need to clean it up
        auth_context_set = False

        try:
            # Validate and set auth context
            auth_context = await self._authenticate(headers)
            set_auth_context(auth_context)
            auth_context_set = True

            # Create send wrapper that clears auth context on final body chunk
            async def send_wrapper(message):
                nonlocal auth_context_set
                try:
                    await send(message)
                finally:
                    # Clear auth context when we've sent the final body chunk
                    if (
                            message.get("type") == "http.response.body"
                            and not message.get("more_body", False)
                            and auth_context_set
                    ):
                        clear_auth_context()
                        auth_context_set = False

            # Call downstream app with our send wrapper
            await self.app(scope, receive, send_wrapper)

        except (InvalidPublishableKeyError, InvalidTokenError, MissingAuthHeaderError,
                NoAuthProviderError, AuthProviderMismatchError, NoAgentConfiguredError) as e:
            # Auth error - send error response
            logger.warning(f"Auth failed [{type(e).__name__}]: {e.detail}")
            response = Response(
                content=e.detail,
                status_code=e.status_code,
                headers=getattr(e, "headers", None),
            )
            await response(scope, receive, send)

        except Exception as e:
            # Unexpected error - send 500 response
            logger.exception(f"Unexpected error in AuthASGIMiddleware: {e}")
            response = Response(
                content=f"Authentication error: {str(e)}",
                status_code=500,
            )
            await response(scope, receive, send)

        finally:
            # Ensure cleanup happens if not already done
            if auth_context_set:
                clear_auth_context()

    async def _authenticate(self, headers: Dict[str, str]) -> AuthContext:
        """
        Perform authentication using headers.
        Returns AuthContext on success, raises exception on failure.
        """
        # Extract publishable key (header names are lowercased)
        publishable_key = headers.get(PUBLISHABLE_KEY_HEADER)
        if not publishable_key:
            raise InvalidPublishableKeyError(f"Missing {PUBLISHABLE_KEY_HEADER} header")

        # Extract bearer token
        authorization_header = headers.get("authorization")
        if not authorization_header:
            raise MissingAuthHeaderError()

        parts = authorization_header.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            raise InvalidTokenError("Invalid Authorization header format. Expected: Bearer <token>")
        bearer_token = parts[1]

        # Validate with database
        with get_db_context() as db:
            # Validate publishable key
            pk_repo = PublishableKeyRepository(db)
            pk_record = pk_repo.get_active_by_key(publishable_key)

            if not pk_record:
                raise InvalidPublishableKeyError("Invalid or expired publishable key")

            tenant_id = pk_record.tenant_id

            # Get tenant info
            tenant_repo = TenantRepository(db)
            tenant = tenant_repo.get_by_id(tenant_id)
            if not tenant or not tenant.is_active:
                raise InvalidPublishableKeyError("Tenant is inactive")

            # Get auth providers for the tenant
            auth_provider_repo = AuthProviderRepository(db)
            providers = auth_provider_repo.get_active_providers_for_tenant(tenant_id)

            if not providers:
                raise NoAuthProviderError()

            # Find matching provider by issuer
            issuer = get_issuer_from_token(bearer_token)
            if not issuer:
                raise InvalidTokenError("Token missing issuer (iss) claim")

            matching_provider = None
            for provider in providers:
                if provider.issuer_url == issuer:
                    matching_provider = provider
                    break

            if not matching_provider:
                raise AuthProviderMismatchError(issuer)

            # Validate JWT
            claims = await validate_jwt(bearer_token, matching_provider)
            extracted = extract_claims(claims, matching_provider)

            # Upsert end user and identity
            end_user, identity = upsert_user_and_identity(
                db=db,
                tenant_id=tenant_id,
                auth_provider_id=matching_provider.id,
                issuer_url=issuer,
                subject=extracted["subject"],
                email=extracted["email"],
                full_name=extracted["name"],
                raw_claims=extracted["raw_claims"],
            )

            # Load agent associated with the publishable key
            if not pk_record.agent_id:
                raise NoAgentConfiguredError()

            agent_repo = AgentRepository(db)
            agent = agent_repo.get_active_by_id(pk_record.agent_id)
            if not agent:
                raise NoAgentConfiguredError()

            # Build auth context
            return AuthContext(
                tenant_id=tenant_id,
                tenant_nano_id=tenant.nano_id,
                end_user_id=end_user.id,
                end_user_nano_id=end_user.nano_id,
                email=extracted["email"],
                full_name=extracted["name"],
                subject=extracted["subject"],
                auth_provider_id=matching_provider.id,
                raw_claims=extracted["raw_claims"],
                bearer_token=bearer_token,
                publishable_key_id=pk_record.id,
                agent_id=agent.id,
                agent_system_prompt=agent.system_prompt,
                agent_model=agent.model,
                agent_model_provider=agent.model_provider,
                agent_seed=agent.seed,
            )
