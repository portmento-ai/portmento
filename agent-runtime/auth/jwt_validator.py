"""
JWT validation against tenant auth provider configuration.
"""

from typing import Any, Dict, List, Optional, Tuple
from jose import jwt, JWTError
from jose.exceptions import ExpiredSignatureError, JWTClaimsError

from models.auth_models import TenantAuthProvider
from .jwks_client import get_jwks_client
from .exceptions import InvalidTokenError


def _construct_jwks_url(issuer_url: str) -> str:
    """
    Construct the JWKS URL from an issuer URL.
    Follows OpenID Connect Discovery standard.
    """
    base = issuer_url.rstrip("/")
    return f"{base}/.well-known/jwks.json"


def _decode_token_unverified(token: str) -> Tuple[Dict[str, Any], Dict[str, Any]]:
    """
    Decode a JWT without verification to extract headers and claims.

    Returns:
        Tuple of (headers, claims).

    Raises:
        InvalidTokenError: If the token cannot be decoded.
    """
    try:
        headers = jwt.get_unverified_header(token)
        claims = jwt.get_unverified_claims(token)
        return headers, claims
    except JWTError as e:
        raise InvalidTokenError(f"Malformed token: {str(e)}")


async def validate_jwt(
    token: str,
    provider: TenantAuthProvider,
) -> Dict[str, Any]:
    """
    Validate a JWT against the tenant's auth provider configuration.

    Args:
        token: The JWT to validate.
        provider: The auth provider configuration.

    Returns:
        The validated JWT claims.

    Raises:
        InvalidTokenError: If validation fails.
    """
    # Decode without verification first to get headers
    headers, unverified_claims = _decode_token_unverified(token)

    # Check algorithm
    alg = headers.get("alg")
    if alg not in provider.authorized_algs:
        raise InvalidTokenError(f"Algorithm {alg} not allowed")

    # Get the JWKS URL
    jwks_url = provider.jwks_url or _construct_jwks_url(provider.issuer_url)

    # Get the signing key
    kid = headers.get("kid")
    if not kid:
        raise InvalidTokenError("Token missing key ID (kid)")

    jwks_client = get_jwks_client()
    signing_key = await jwks_client.get_signing_key(jwks_url, kid)

    if not signing_key:
        raise InvalidTokenError(f"Signing key not found: {kid}")

    # Build verification options
    options = {
        "verify_signature": True,
        "verify_exp": True,
        "verify_iat": False,
        "require_exp": True,
        "verify_aud": False,  # TODO: re-enable audience checking
        "verify_at_hash": False,
    }

    # Prepare audience validation
    audience = None  # TODO: re-enable: provider.audience if provider.audience else None

    try:
        # Verify the token
        claims = jwt.decode(
            token,
            signing_key,
            algorithms=provider.authorized_algs,
            audience=audience,
            issuer=provider.issuer_url,
            options=options,
        )

        # Validate tenant claim if configured
        if provider.tenant_claim and provider.tenant_claim_value:
            token_tenant_value = claims.get(provider.tenant_claim)
            if token_tenant_value != provider.tenant_claim_value:
                raise InvalidTokenError(
                    f"Tenant claim mismatch: expected {provider.tenant_claim_value}, "
                    f"got {token_tenant_value}"
                )

        return claims

    except ExpiredSignatureError:
        raise InvalidTokenError("Token has expired")
    except JWTClaimsError as e:
        raise InvalidTokenError(f"Invalid claims: {str(e)}")
    except JWTError as e:
        raise InvalidTokenError(f"Token validation failed: {str(e)}")


def _first_claim(claims: Dict[str, Any], *keys: str) -> Optional[str]:
    """Return the first non-None value found among the given claim keys."""
    for key in keys:
        value = claims.get(key)
        if value is not None:
            return value
    return None


def extract_claims(
    claims: Dict[str, Any],
    provider: TenantAuthProvider,
) -> Dict[str, Any]:
    """
    Extract standard claims from JWT using provider's claim mapping.

    Args:
        claims: The validated JWT claims.
        provider: The auth provider configuration.

    Returns:
        Dictionary with subject, email, and name extracted from claims.
    """
    email = _first_claim(claims, provider.email_claim, "email", "emailAddress", "mail")
    name = _first_claim(claims, provider.name_claim, "name", "given_name", "firstName", "preferred_username")

    return {
        "subject": claims.get(provider.subject_claim, claims.get("sub")),
        "email": email,
        "name": name,
        "raw_claims": claims,
    }


def get_issuer_from_token(token: str) -> Optional[str]:
    """
    Extract the issuer (iss) claim from a token without verification.

    Args:
        token: The JWT to examine.

    Returns:
        The issuer claim value, or None if not present.
    """
    try:
        _, claims = _decode_token_unverified(token)
        return claims.get("iss")
    except InvalidTokenError:
        return None
