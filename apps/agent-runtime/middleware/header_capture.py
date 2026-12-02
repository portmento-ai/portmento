"""
Middleware to capture incoming request headers and store them in request context.
"""
from typing import Callable

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from shared.request_context import set_request_headers


class HeaderCaptureMiddleware(BaseHTTPMiddleware):
    """
    Middleware that captures incoming request headers and stores them
    in the request context for access by downstream services.
    """

    # Headers to forward to tool calls
    PASSTHROUGH_HEADERS = [
        "x-company-id",
        "x-user-id",
        "x-tenant-id",
        "x-request-id",
        "x-correlation-id",
        "tenant"
    ]

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Extract headers we want to pass through
        headers_to_forward = {}

        for header_name in self.PASSTHROUGH_HEADERS:
            value = request.headers.get(header_name)
            if value:
                headers_to_forward[header_name] = value

        # HARDCODED
        headers_to_forward["tenant"] = "308a127f-efca-45f3-9b92-7bc2d8051eb0"

        # Store in context for access by ToolService
        set_request_headers(headers_to_forward)

        # Continue with the request
        response = await call_next(request)
        return response
