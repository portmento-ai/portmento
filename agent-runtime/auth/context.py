"""
Request-scoped authentication context using contextvars.
"""

from contextvars import ContextVar
from dataclasses import dataclass
from typing import Any, Dict, Optional


@dataclass
class AuthContext:
    """
    Holds authenticated user information for the current request.
    """
    tenant_id: int
    tenant_nano_id: str
    end_user_id: int
    end_user_nano_id: str
    email: Optional[str]
    full_name: Optional[str]
    subject: str
    auth_provider_id: int
    raw_claims: Dict[str, Any]
    bearer_token: str
    publishable_key_id: int
    agent_id: int
    agent_system_prompt: str
    agent_model: Optional[str]
    agent_model_provider: Optional[str]
    agent_seed: Optional[int]


# Context variable for storing auth context per request
_auth_context: ContextVar[Optional[AuthContext]] = ContextVar("auth_context", default=None)


def get_auth_context() -> Optional[AuthContext]:
    """
    Get the current request's auth context.

    Returns:
        The AuthContext for the current request, or None if not authenticated.
    """
    return _auth_context.get()


def set_auth_context(context: Optional[AuthContext]) -> None:
    """
    Set the auth context for the current request.

    Args:
        context: The AuthContext to set, or None to clear.
    """
    _auth_context.set(context)


def clear_auth_context() -> None:
    """
    Clear the auth context for the current request.
    """
    _auth_context.set(None)
