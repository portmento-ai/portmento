from typing import Dict, List, Tuple

# Auth configuration
PUBLISHABLE_KEY_HEADER = "portmento-key"  # lowercase for comparison
SKIP_AUTH_PATHS = {"/health", "/docs", "/openapi.json", "/v1/teams/webhook"}


def parse_headers(raw_headers: List[Tuple[bytes, bytes]]) -> Dict[str, str]:
    """
    Parse ASGI raw headers (list of byte tuples) into a case-insensitive dict.
    Keys are lowercased for consistent lookup.
    """
    headers = {}
    for key, value in raw_headers:
        try:
            headers[key.decode("latin-1").lower()] = value.decode("latin-1")
        except (UnicodeDecodeError, AttributeError):
            continue
    return headers
