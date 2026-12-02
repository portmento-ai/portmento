"""
Async JWKS fetcher with TTL caching.
"""

import asyncio
from typing import Any, Dict, Optional
from datetime import datetime, timezone, timedelta

import httpx
from jose import jwk
from jose.utils import base64url_decode


class JWKSClient:
    """
    Fetches and caches JWKS (JSON Web Key Sets) from identity providers.
    Implements TTL-based caching to avoid excessive network requests.
    """

    def __init__(self, cache_ttl_seconds: int = 3600):
        """
        Initialize the JWKS client.

        Args:
            cache_ttl_seconds: How long to cache JWKS data (default 1 hour).
        """
        self._cache: Dict[str, Dict[str, Any]] = {}
        self._cache_timestamps: Dict[str, datetime] = {}
        self._cache_ttl = timedelta(seconds=cache_ttl_seconds)
        self._locks: Dict[str, asyncio.Lock] = {}

    def _get_lock(self, jwks_url: str) -> asyncio.Lock:
        """Get or create a lock for a specific JWKS URL to prevent thundering herd."""
        if jwks_url not in self._locks:
            self._locks[jwks_url] = asyncio.Lock()
        return self._locks[jwks_url]

    def _is_cache_valid(self, jwks_url: str) -> bool:
        """Check if the cached JWKS is still valid."""
        if jwks_url not in self._cache_timestamps:
            return False
        cached_time = self._cache_timestamps[jwks_url]
        return datetime.now(timezone.utc) - cached_time < self._cache_ttl

    async def get_jwks(self, jwks_url: str) -> Dict[str, Any]:
        """
        Fetch JWKS from URL, using cache if valid.

        Args:
            jwks_url: The URL to fetch JWKS from.

        Returns:
            The JWKS as a dictionary.

        Raises:
            httpx.HTTPError: If the HTTP request fails.
            ValueError: If the response is not valid JSON.
        """
        if self._is_cache_valid(jwks_url):
            return self._cache[jwks_url]

        lock = self._get_lock(jwks_url)
        async with lock:
            # Double-check after acquiring lock
            if self._is_cache_valid(jwks_url):
                return self._cache[jwks_url]

            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(jwks_url)
                response.raise_for_status()
                jwks_data = response.json()

            self._cache[jwks_url] = jwks_data
            self._cache_timestamps[jwks_url] = datetime.now(timezone.utc)
            return jwks_data

    async def get_signing_key(self, jwks_url: str, kid: str) -> Optional[Dict[str, Any]]:
        """
        Get a specific signing key from the JWKS by key ID.

        Args:
            jwks_url: The URL to fetch JWKS from.
            kid: The key ID to look for.

        Returns:
            The matching key, or None if not found.
        """
        jwks = await self.get_jwks(jwks_url)
        keys = jwks.get("keys", [])

        for key in keys:
            if key.get("kid") == kid:
                return key

        # Key not found, try refreshing the cache
        self._invalidate_cache(jwks_url)
        jwks = await self.get_jwks(jwks_url)
        keys = jwks.get("keys", [])

        for key in keys:
            if key.get("kid") == kid:
                return key

        return None

    def _invalidate_cache(self, jwks_url: str) -> None:
        """Invalidate the cache for a specific JWKS URL."""
        if jwks_url in self._cache:
            del self._cache[jwks_url]
        if jwks_url in self._cache_timestamps:
            del self._cache_timestamps[jwks_url]

    def clear_cache(self) -> None:
        """Clear all cached JWKS data."""
        self._cache.clear()
        self._cache_timestamps.clear()


# Global singleton instance
_jwks_client: Optional[JWKSClient] = None


def get_jwks_client() -> JWKSClient:
    """
    Get the global JWKS client instance.

    Returns:
        The singleton JWKSClient instance.
    """
    global _jwks_client
    if _jwks_client is None:
        _jwks_client = JWKSClient()
    return _jwks_client


def init_jwks_client(cache_ttl_seconds: int = 3600) -> JWKSClient:
    """
    Initialize the global JWKS client with custom settings.

    Args:
        cache_ttl_seconds: How long to cache JWKS data.

    Returns:
        The initialized JWKSClient instance.
    """
    global _jwks_client
    _jwks_client = JWKSClient(cache_ttl_seconds=cache_ttl_seconds)
    return _jwks_client


def shutdown_jwks_client() -> None:
    """
    Shutdown and clear the global JWKS client.
    """
    global _jwks_client
    if _jwks_client is not None:
        _jwks_client.clear_cache()
        _jwks_client = None
