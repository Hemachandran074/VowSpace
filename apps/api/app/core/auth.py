from collections.abc import Callable
from functools import lru_cache
from typing import Annotated, Literal

import jwt
from fastapi import Depends, Header
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel

from app.core.config import Settings, get_settings
from app.core.deps import get_admin_db
from app.core.errors import AppError

WorkspaceRole = Literal["owner", "admin", "designer", "member"]

_bearer_scheme = HTTPBearer(auto_error=False)


class AuthenticatedUser(BaseModel):
    """Verified Supabase user identity extracted from JWT."""

    user_id: str
    email: str | None = None
    full_name: str | None = None


class WorkspaceContext(BaseModel):
    """Authenticated user paired with verified active workspace and role."""

    user: AuthenticatedUser
    workspace_id: str
    role: WorkspaceRole


@lru_cache(maxsize=4)
def _get_jwks_client(jwks_url: str) -> jwt.PyJWKClient:
    return jwt.PyJWKClient(jwks_url)


def verify_supabase_jwt(token: str, settings: Settings) -> AuthenticatedUser:
    """Verify a Supabase Auth JWT via configured secret or Supabase JWKS."""
    try:
        header = jwt.get_unverified_header(token)
    except jwt.PyJWTError as exc:
        raise AppError(401, "INVALID_TOKEN", "Malformed authorization token.") from exc

    alg = header.get("alg", "")
    payload: dict[str, object]

    try:
        if alg.startswith("HS") and settings.supabase_jwt_secret:
            payload = jwt.decode(
                token,
                settings.supabase_jwt_secret,
                algorithms=[alg],
                audience="authenticated",
            )
        elif settings.supabase_url:
            jwks_url = f"{settings.supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
            signing_key = _get_jwks_client(jwks_url).get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=[alg] if alg else ["RS256", "ES256"],
                audience="authenticated",
            )
        else:
            raise AppError(
                503,
                "AUTH_NOT_CONFIGURED",
                "JWT verification is not configured.",
            )
    except AppError:
        raise
    except jwt.ExpiredSignatureError as exc:
        raise AppError(401, "TOKEN_EXPIRED", "Session token has expired.") from exc
    except jwt.PyJWTError as exc:
        raise AppError(401, "INVALID_TOKEN", "Invalid authorization token.") from exc

    sub = payload.get("sub")
    if not isinstance(sub, str) or not sub:
        raise AppError(401, "INVALID_TOKEN", "Token missing subject claim.")

    email = payload.get("email") if isinstance(payload.get("email"), str) else None
    meta = payload.get("user_metadata")
    full_name = (
        meta.get("full_name")
        if isinstance(meta, dict) and isinstance(meta.get("full_name"), str)
        else None
    )

    return AuthenticatedUser(user_id=sub, email=email, full_name=full_name)


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer_scheme)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> AuthenticatedUser:
    """Require a valid Supabase Bearer JWT."""
    if not credentials or not credentials.credentials:
        raise AppError(401, "UNAUTHORIZED", "Missing Bearer token.")
    return verify_supabase_jwt(credentials.credentials, settings)


def get_workspace_context(
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    sb: Annotated[object, Depends(get_admin_db)],
    x_workspace_id: Annotated[str | None, Header(alias="X-Workspace-Id")] = None,
) -> WorkspaceContext:
    """Resolve and verify active workspace membership from X-Workspace-Id."""
    if not x_workspace_id:
        raise AppError(400, "MISSING_WORKSPACE", "X-Workspace-Id header is required.")

    result = (
        sb.table("organization_members")  # type: ignore[attr-defined]
        .select("role")
        .eq("organization_id", x_workspace_id)
        .eq("user_id", user.user_id)
        .limit(1)
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(403, "FORBIDDEN", "Not a member of the requested workspace.")

    role = rows[0]["role"]
    if role not in ("owner", "admin", "designer", "member"):
        raise AppError(403, "FORBIDDEN", "Invalid workspace role.")

    return WorkspaceContext(user=user, workspace_id=x_workspace_id, role=role)


def require_role(*allowed_roles: WorkspaceRole) -> Callable[[WorkspaceContext], WorkspaceContext]:
    """Enforce one of the allowed workspace roles on the active workspace."""

    def _dependency(
        ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    ) -> WorkspaceContext:
        if ctx.role not in allowed_roles:
            raise AppError(
                403,
                "INSUFFICIENT_ROLE",
                f"Role '{ctx.role}' is not permitted for this action.",
            )
        return ctx

    return _dependency
