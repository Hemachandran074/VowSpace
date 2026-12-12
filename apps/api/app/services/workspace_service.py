import uuid
from pathlib import Path

from supabase import Client

from app.core.auth import AuthenticatedUser, WorkspaceContext
from app.core.config import Settings
from app.core.errors import AppError
from app.schemas.auth import (
    MeOut,
    MePatchRequest,
    UploadFilenameRequest,
    UserProfileOut,
    WorkspaceCreateRequest,
    WorkspaceOut,
    WorkspacePatchRequest,
    WorkspaceSummaryOut,
)
from app.schemas.common import SignedUploadResponse
from app.services.storage_service import create_signed_upload


def get_me(sb: Client, user: AuthenticatedUser) -> MeOut:
    """Return user profile and workspace memberships."""
    members_res = (
        sb.table("organization_members")
        .select(
            "organization_id, role, display_name, phone, avatar_url, "
            "organizations(id, name, unit_preference, default_currency)"
        )
        .eq("user_id", user.user_id)
        .execute()
    )
    rows = members_res.data or []

    display_name = user.full_name
    phone: str | None = None
    avatar_url: str | None = None
    workspaces: list[WorkspaceSummaryOut] = []

    for row in rows:
        if not display_name and row.get("display_name"):
            display_name = row["display_name"]
        if not phone and row.get("phone"):
            phone = row["phone"]
        if not avatar_url and row.get("avatar_url"):
            avatar_url = row["avatar_url"]

        org = row.get("organizations")
        if isinstance(org, dict):
            workspaces.append(
                WorkspaceSummaryOut(
                    id=str(org["id"]),
                    name=str(org["name"]),
                    role=row["role"],
                    unit_preference=org.get("unit_preference", "metric"),
                    default_currency=org.get("default_currency", "USD"),
                )
            )

    return MeOut(
        user=UserProfileOut(
            user_id=user.user_id,
            email=user.email,
            display_name=display_name,
            phone=phone,
            avatar_url=avatar_url,
        ),
        workspaces=workspaces,
    )


def update_me(sb: Client, user: AuthenticatedUser, body: MePatchRequest) -> UserProfileOut:
    """Update profile fields across the user's membership rows."""
    updates = body.model_dump(exclude_none=True)
    if updates:
        sb.table("organization_members").update(updates).eq("user_id", user.user_id).execute()

    return UserProfileOut(
        user_id=user.user_id,
        email=user.email,
        display_name=body.display_name or user.full_name,
        phone=body.phone,
        avatar_url=body.avatar_url,
    )


def create_avatar_upload_url(
    sb: Client,
    settings: Settings,
    user: AuthenticatedUser,
    body: UploadFilenameRequest,
) -> SignedUploadResponse:
    """Generate a signed upload URL for a user avatar."""
    ext = Path(body.filename).suffix.lower() or ".png"
    path = f"avatars/{user.user_id}/{uuid.uuid4()}{ext}"
    signed_url = create_signed_upload(sb, settings, path)
    return SignedUploadResponse(
        signed_upload_url=signed_url,
        path=path,
        expires_in_seconds=settings.signed_url_ttl_seconds,
    )


def create_workspace(
    sb: Client,
    user: AuthenticatedUser,
    body: WorkspaceCreateRequest,
) -> WorkspaceOut:
    """Create an organization and add the creator as owner."""
    org_res = (
        sb.table("organizations")
        .insert(
            {
                "name": body.name.strip(),
                "unit_preference": body.unit_preference,
                "default_currency": body.default_currency,
            }
        )
        .execute()
    )
    org_rows = org_res.data or []
    if not org_rows:
        raise AppError(500, "WORKSPACE_CREATE_FAILED", "Failed to create workspace.")

    org = org_rows[0]
    sb.table("organization_members").insert(
        {
            "organization_id": org["id"],
            "user_id": user.user_id,
            "role": "owner",
            "display_name": user.full_name,
        }
    ).execute()

    return WorkspaceOut(
        id=str(org["id"]),
        name=str(org["name"]),
        default_currency=org.get("default_currency", "USD"),
        unit_preference=org.get("unit_preference", "metric"),
        plan=org.get("plan", "starter"),
        role="owner",
    )


def list_workspaces(sb: Client, user: AuthenticatedUser) -> list[WorkspaceSummaryOut]:
    """List workspaces belonging to the authenticated user."""
    return get_me(sb, user).workspaces


def get_current_workspace(sb: Client, ctx: WorkspaceContext) -> WorkspaceOut:
    """Fetch full details for the active workspace."""
    res = (
        sb.table("organizations")
        .select("*")
        .eq("id", ctx.workspace_id)
        .limit(1)
        .execute()
    )
    rows = res.data or []
    if not rows:
        raise AppError(404, "WORKSPACE_NOT_FOUND", "Workspace not found.")
    org = rows[0]
    return WorkspaceOut(
        id=str(org["id"]),
        name=str(org["name"]),
        logo_url=org.get("logo_url"),
        phone=org.get("phone"),
        address=org.get("address"),
        gst_number=org.get("gst_number"),
        default_currency=org.get("default_currency", "USD"),
        unit_preference=org.get("unit_preference", "metric"),
        plan=org.get("plan", "starter"),
        role=ctx.role,
    )


def update_current_workspace(
    sb: Client,
    ctx: WorkspaceContext,
    body: WorkspacePatchRequest,
) -> WorkspaceOut:
    """Update active workspace settings (owner/admin only)."""
    updates = body.model_dump(exclude_none=True)
    if updates:
        sb.table("organizations").update(updates).eq("id", ctx.workspace_id).execute()
    return get_current_workspace(sb, ctx)


def create_logo_upload_url(
    sb: Client,
    settings: Settings,
    ctx: WorkspaceContext,
    body: UploadFilenameRequest,
) -> SignedUploadResponse:
    """Create a signed upload URL for a workspace logo."""
    ext = Path(body.filename).suffix.lower() or ".png"
    path = f"assets/{ctx.workspace_id}/branding/logo-{uuid.uuid4()}{ext}"
    signed_url = create_signed_upload(sb, settings, path)
    return SignedUploadResponse(
        signed_upload_url=signed_url,
        path=path,
        expires_in_seconds=settings.signed_url_ttl_seconds,
    )
