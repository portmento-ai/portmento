"""
Custom exceptions for authentication failures.
"""

from fastapi import HTTPException, status


class AuthenticationError(HTTPException):
    """Base exception for authentication errors."""

    def __init__(self, detail: str = "Authentication failed"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            headers={"WWW-Authenticate": "Bearer"},
        )


class InvalidTokenError(AuthenticationError):
    """Raised when the JWT token is invalid, expired, or cannot be validated."""

    def __init__(self, detail: str = "Invalid or expired token"):
        super().__init__(detail=detail)


class InvalidPublishableKeyError(HTTPException):
    """Raised when the publishable key is missing, invalid, or inactive."""

    def __init__(self, detail: str = "Invalid or missing publishable key"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
        )


class MissingAuthHeaderError(AuthenticationError):
    """Raised when the Authorization header is missing."""

    def __init__(self):
        super().__init__(detail="Missing Authorization header")


class NoAuthProviderError(AuthenticationError):
    """Raised when no auth provider is configured for the tenant."""

    def __init__(self):
        super().__init__(detail="No auth provider configured for this tenant")


class AuthProviderMismatchError(AuthenticationError):
    """Raised when the JWT issuer doesn't match any configured auth provider."""

    def __init__(self, issuer: str):
        super().__init__(detail=f"No auth provider configured for issuer: {issuer}")


class NoAgentConfiguredError(HTTPException):
    """Raised when no agent is associated with the publishable key."""

    def __init__(self):
        super().__init__(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No agent is configured for this publishable key",
        )
