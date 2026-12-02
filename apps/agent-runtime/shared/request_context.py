"""
Request context module for passing request-scoped data (like headers) through the call stack.
Uses Python's contextvars for async-safe context propagation.
"""
from contextvars import ContextVar
from typing import Dict, Optional

# Context variable to store headers from the incoming request
_request_headers: ContextVar[Dict[str, str]] = ContextVar("request_headers", default={})


def set_request_headers(headers: Dict[str, str]) -> None:
    """Set the request headers in the current context."""
    _request_headers.set(headers)


def get_request_headers() -> Dict[str, str]:
    """Get the request headers from the current context."""
    return _request_headers.get()


def get_header(name: str) -> Optional[str]:
    """Get a specific header by name (case-insensitive)."""
    headers = _request_headers.get()
    # Headers are case-insensitive, so normalize to lowercase
    name_lower = name.lower()
    for key, value in headers.items():
        if key.lower() == name_lower:
            return value
    return None
