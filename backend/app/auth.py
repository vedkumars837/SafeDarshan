"""
Lightweight admin authentication.

This is intentionally simple for a hackathon prototype: hardcoded admin
credentials (overridable via env vars) and an in-memory token store.
A real production deployment would replace this with hashed passwords in
the database, JWT with expiry, and HTTPS-only cookies - but the shape of
the login flow (credentials in, bearer token out, token required for
admin-only actions) is the same either way.
"""
import os
import secrets

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "SafeDarshan@2026")

# Tokens reset whenever the server restarts - fine for a demo, not for production.
_valid_tokens: set[str] = set()


def issue_token(username: str, password: str) -> str | None:
    if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
        token = secrets.token_hex(20)
        _valid_tokens.add(token)
        return token
    return None


def is_valid_token(token: str) -> bool:
    return token in _valid_tokens


def revoke_token(token: str) -> None:
    _valid_tokens.discard(token)
