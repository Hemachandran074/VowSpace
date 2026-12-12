import secrets
from datetime import UTC, datetime, timedelta

from supabase import Client

from app.core.auth import WorkspaceContext
from app.core.config import Settings
from app.core.errors import AppError
from app.core.security import hash_pin, hash_token, verify_pin
from app.schemas.studio import (
    ApprovalOut,
    DesignCreateRequest,
    DesignOut,
    DesignSceneOut,
    DesignScenePutRequest,
    PortalApproveRequest,
    PortalDesignOut,
    SceneGraph,
    ShareLinkCreatedOut,
    ShareLinkCreateRequest,
    ShareLinkOut,
    VenueCreateRequest,
    VenueOut,
    VenuePatchRequest,
)
from app.services.storage_service import create_signed_read_url

MAX_PIN_ATTEMPTS = 5
PIN_LOCKOUT_MINUTES = 15


def _to_venue_out(row: dict[str, object]) -> VenueOut:
    return VenueOut(
        id=str(row["id"]),
        event_id=str(row["event_id"]) if row.get("event_id") else None,
        name=str(row["name"]),
        length_m=float(row["length_m"]),  # type: ignore[arg-type]
        width_m=float(row["width_m"]),  # type: ignore[arg-type]
        height_m=float(row["height_m"]),  # type: ignore[arg-type]
        capacity=int(row.get("capacity") or 200),  # type: ignore[arg-type]
        is_outdoor_lawn=bool(row.get("is_outdoor_lawn", False)),
        lighting_preset=str(row.get("lighting_preset") or "evening"),  # type: ignore[arg-type]
        elements_json=list(row.get("elements_json") or []),  # type: ignore[arg-type]
    )


def _to_design_out(row: dict[str, object]) -> DesignOut:
    return DesignOut(
        id=str(row["id"]),
        event_id=str(row["event_id"]) if row.get("event_id") else None,
        venue_id=str(row["venue_id"]) if row.get("venue_id") else None,
        title=str(row["title"]),
        version_number=int(row.get("version_number") or 1),  # type: ignore[arg-type]
        type=str(row.get("type") or "master"),  # type: ignore[arg-type]
        status=str(row.get("status") or "draft"),  # type: ignore[arg-type]
        is_locked=bool(row.get("is_locked", False)),
    )


def _to_share_link_out(row: dict[str, object]) -> ShareLinkOut:
    return ShareLinkOut(
        id=str(row["id"]),
        design_id=str(row["design_id"]),
        allow_client_color_swap=bool(row.get("allow_client_color_swap", True)),
        has_pin=bool(row.get("pin_hash")),
        expires_at=str(row["expires_at"]),
        is_revoked=bool(row.get("is_revoked", False)),
        created_at=str(row["created_at"]),
    )


# ---------------------------------------------------------------------------
# Venues
# ---------------------------------------------------------------------------


def list_venues(sb: Client, ctx: WorkspaceContext) -> list[VenueOut]:
    res = (
        sb.table("venues")
        .select("*")
        .eq("organization_id", ctx.workspace_id)
        .order("created_at", desc=True)
        .execute()
    )
    return [_to_venue_out(r) for r in (res.data or [])]


def create_venue(sb: Client, ctx: WorkspaceContext, body: VenueCreateRequest) -> VenueOut:
    res = (
        sb.table("venues")
        .insert(
            {
                "organization_id": ctx.workspace_id,
                **body.model_dump(),
            }
        )
        .execute()
    )
    rows = res.data or []
    if not rows:
        raise AppError(500, "VENUE_CREATE_FAILED", "Failed to create venue.")
    return _to_venue_out(rows[0])


def get_venue(sb: Client, ctx: WorkspaceContext, venue_id: str) -> VenueOut:
    res = (
        sb.table("venues")
        .select("*")
        .eq("id", venue_id)
        .eq("organization_id", ctx.workspace_id)
        .limit(1)
        .execute()
    )
    rows = res.data or []
    if not rows:
        raise AppError(404, "VENUE_NOT_FOUND", "Venue not found.")
    return _to_venue_out(rows[0])


def update_venue(
    sb: Client,
    ctx: WorkspaceContext,
    venue_id: str,
    body: VenuePatchRequest,
) -> VenueOut:
    get_venue(sb, ctx, venue_id)
    updates = body.model_dump(exclude_none=True)
    if updates:
        updates["updated_at"] = datetime.now(UTC).isoformat()
        sb.table("venues").update(updates).eq("id", venue_id).eq(
            "organization_id", ctx.workspace_id
        ).execute()
    return get_venue(sb, ctx, venue_id)


# ---------------------------------------------------------------------------
# Designs & Declarative Scene JSON
# ---------------------------------------------------------------------------


def list_event_designs(sb: Client, ctx: WorkspaceContext, event_id: str) -> list[DesignOut]:
    res = (
        sb.table("designs")
        .select("*")
        .eq("event_id", event_id)
        .eq("organization_id", ctx.workspace_id)
        .order("version_number", desc=True)
        .execute()
    )
    return [_to_design_out(r) for r in (res.data or [])]


def create_event_design(
    sb: Client,
    ctx: WorkspaceContext,
    event_id: str,
    body: DesignCreateRequest,
) -> DesignOut:
    res = (
        sb.table("designs")
        .insert(
            {
                "organization_id": ctx.workspace_id,
                "event_id": event_id,
                "venue_id": body.venue_id,
                "title": body.title.strip(),
                "scene_graph": body.scene_graph.model_dump(),
            }
        )
        .execute()
    )
    rows = res.data or []
    if not rows:
        raise AppError(500, "DESIGN_CREATE_FAILED", "Failed to create design.")
    return _to_design_out(rows[0])


def _get_design_row(sb: Client, ctx: WorkspaceContext, design_id: str) -> dict[str, object]:
    res = (
        sb.table("designs")
        .select("*")
        .eq("id", design_id)
        .eq("organization_id", ctx.workspace_id)
        .limit(1)
        .execute()
    )
    rows = res.data or []
    if not rows:
        raise AppError(404, "DESIGN_NOT_FOUND", "Design not found.")
    return rows[0]


def get_design(sb: Client, ctx: WorkspaceContext, design_id: str) -> DesignOut:
    return _to_design_out(_get_design_row(sb, ctx, design_id))


def get_design_scene(sb: Client, ctx: WorkspaceContext, design_id: str) -> DesignSceneOut:
    row = _get_design_row(sb, ctx, design_id)
    graph = SceneGraph.model_validate(row.get("scene_graph") or {"schema_version": 1})
    return DesignSceneOut(
        design_id=str(row["id"]),
        status=str(row.get("status") or "draft"),  # type: ignore[arg-type]
        scene_graph=graph,
        updated_at=str(row.get("updated_at") or datetime.now(UTC).isoformat()),
    )


def save_design_scene(
    sb: Client,
    ctx: WorkspaceContext,
    design_id: str,
    body: DesignScenePutRequest,
) -> DesignSceneOut:
    row = _get_design_row(sb, ctx, design_id)
    if row.get("status") == "approved":
        raise AppError(409, "DESIGN_APPROVED", "Approved designs are read-only.")

    locked_by = row.get("locked_by_user_id")
    if row.get("is_locked") and locked_by and str(locked_by) != ctx.user.user_id:
        raise AppError(423, "DESIGN_LOCKED", "Design is currently locked by another editor.")

    now = datetime.now(UTC).isoformat()
    sb.table("designs").update(
        {
            "scene_graph": body.scene_graph.model_dump(),
            "updated_at": now,
        }
    ).eq("id", design_id).eq("organization_id", ctx.workspace_id).execute()

    return DesignSceneOut(
        design_id=design_id,
        status=str(row.get("status") or "draft"),  # type: ignore[arg-type]
        scene_graph=body.scene_graph,
        updated_at=now,
    )


# ---------------------------------------------------------------------------
# Share Links & Public Client Portal
# ---------------------------------------------------------------------------


def create_share_link(
    sb: Client,
    ctx: WorkspaceContext,
    design_id: str,
    body: ShareLinkCreateRequest,
) -> ShareLinkCreatedOut:
    _get_design_row(sb, ctx, design_id)

    raw_token = secrets.token_urlsafe(32)
    token_hash = hash_token(raw_token)
    pin_hash = hash_pin(body.pin) if body.pin else None
    expires_at = (datetime.now(UTC) + timedelta(days=body.expires_in_days)).isoformat()

    res = (
        sb.table("client_share_links")
        .insert(
            {
                "organization_id": ctx.workspace_id,
                "design_id": design_id,
                "token_hash": token_hash,
                "pin_hash": pin_hash,
                "allow_client_color_swap": body.allow_client_color_swap,
                "expires_at": expires_at,
                "created_by": ctx.user.user_id,
            }
        )
        .execute()
    )
    rows = res.data or []
    if not rows:
        raise AppError(500, "SHARE_LINK_FAILED", "Failed to create share link.")
    base = _to_share_link_out(rows[0])
    return ShareLinkCreatedOut(
        **base.model_dump(),
        token=raw_token,
        portal_path=f"/portal/{raw_token}",
    )


def list_share_links(
    sb: Client,
    ctx: WorkspaceContext,
    design_id: str,
) -> list[ShareLinkOut]:
    _get_design_row(sb, ctx, design_id)
    res = (
        sb.table("client_share_links")
        .select("*")
        .eq("design_id", design_id)
        .eq("organization_id", ctx.workspace_id)
        .order("created_at", desc=True)
        .execute()
    )
    return [_to_share_link_out(r) for r in (res.data or [])]


def revoke_share_link(sb: Client, ctx: WorkspaceContext, link_id: str) -> ShareLinkOut:
    res = (
        sb.table("client_share_links")
        .update({"is_revoked": True})
        .eq("id", link_id)
        .eq("organization_id", ctx.workspace_id)
        .execute()
    )
    rows = res.data or []
    if not rows:
        raise AppError(404, "SHARE_LINK_NOT_FOUND", "Share link not found.")
    return _to_share_link_out(rows[0])


def _resolve_active_share_link(
    sb: Client,
    token: str,
    pin: str | None,
) -> tuple[dict[str, object], bool]:
    """Resolve and validate token hash, expiry, revocation, and optional PIN."""
    token_hash = hash_token(token)
    res = (
        sb.table("client_share_links")
        .select("*")
        .eq("token_hash", token_hash)
        .limit(1)
        .execute()
    )
    rows = res.data or []
    if not rows:
        raise AppError(404, "PORTAL_LINK_INVALID", "Share link is invalid.")

    link = rows[0]
    if link.get("is_revoked"):
        raise AppError(410, "PORTAL_LINK_REVOKED", "This share link has been revoked.")

    expires_raw = str(link["expires_at"]).replace("Z", "+00:00")
    if datetime.fromisoformat(expires_raw) < datetime.now(UTC):
        raise AppError(410, "PORTAL_LINK_EXPIRED", "This share link has expired.")

    stored_pin_hash = link.get("pin_hash")
    if not stored_pin_hash:
        return link, True

    locked_until_raw = link.get("pin_locked_until")
    if locked_until_raw:
        locked_until = datetime.fromisoformat(str(locked_until_raw).replace("Z", "+00:00"))
        if locked_until > datetime.now(UTC):
            raise AppError(
                429,
                "PIN_LOCKED",
                "Too many failed PIN attempts. Try again later.",
            )

    if not pin:
        return link, False

    if not verify_pin(pin, str(stored_pin_hash)):
        attempts = int(link.get("failed_pin_attempts") or 0) + 1
        update_payload: dict[str, object] = {"failed_pin_attempts": attempts}
        if attempts >= MAX_PIN_ATTEMPTS:
            update_payload["pin_locked_until"] = (
                datetime.now(UTC) + timedelta(minutes=PIN_LOCKOUT_MINUTES)
            ).isoformat()
        sb.table("client_share_links").update(update_payload).eq("id", link["id"]).execute()
        raise AppError(403, "INVALID_PIN", "Incorrect PIN.")

    if int(link.get("failed_pin_attempts") or 0) > 0:
        sb.table("client_share_links").update(
            {"failed_pin_attempts": 0, "pin_locked_until": None}
        ).eq("id", link["id"]).execute()

    return link, True


def get_portal_design(
    sb: Client,
    settings: Settings,
    token: str,
    pin: str | None = None,
) -> PortalDesignOut:
    """Public portal lookup returning sanitized design data and signed GLB URLs."""
    link, pin_verified = _resolve_active_share_link(sb, token, pin)
    design_res = (
        sb.table("designs")
        .select("*")
        .eq("id", link["design_id"])
        .limit(1)
        .execute()
    )
    design_rows = design_res.data or []
    if not design_rows:
        raise AppError(404, "DESIGN_NOT_FOUND", "Linked design was not found.")
    design = design_rows[0]

    pin_required = bool(link.get("pin_hash"))
    if not pin_verified:
        return PortalDesignOut(
            design_id=str(design["id"]),
            title=str(design["title"]),
            status=str(design.get("status") or "shared"),  # type: ignore[arg-type]
            allow_client_color_swap=bool(link.get("allow_client_color_swap", True)),
            pin_required=pin_required,
            pin_verified=False,
        )

    venue_out: VenueOut | None = None
    if design.get("venue_id"):
        venue_res = (
            sb.table("venues")
            .select("*")
            .eq("id", design["venue_id"])
            .limit(1)
            .execute()
        )
        if venue_res.data:
            venue_out = _to_venue_out(venue_res.data[0])

    graph = SceneGraph.model_validate(design.get("scene_graph") or {"schema_version": 1})
    signed_urls: dict[str, str] = {}
    asset_ids = list({obj.asset_id for obj in graph.objects})
    if asset_ids:
        assets_res = (
            sb.table("assets")
            .select("id, storage_path")
            .in_("id", asset_ids)
            .eq("status", "ready")
            .execute()
        )
        for asset_row in assets_res.data or []:
            signed_urls[str(asset_row["id"])] = create_signed_read_url(
                sb, settings, str(asset_row["storage_path"])
            )

    return PortalDesignOut(
        design_id=str(design["id"]),
        title=str(design["title"]),
        status=str(design.get("status") or "shared"),  # type: ignore[arg-type]
        allow_client_color_swap=bool(link.get("allow_client_color_swap", True)),
        pin_required=pin_required,
        pin_verified=True,
        venue=venue_out,
        scene_graph=graph,
        asset_signed_urls=signed_urls,
    )


def submit_portal_approval(
    sb: Client,
    token: str,
    body: PortalApproveRequest,
    ip_address: str | None,
    user_agent: str | None,
) -> ApprovalOut:
    """Record an immutable client approval or proposal and freeze approved designs."""
    link, pin_verified = _resolve_active_share_link(sb, token, body.pin)
    if not pin_verified:
        raise AppError(403, "PIN_REQUIRED", "PIN verification is required.")

    design_res = (
        sb.table("designs")
        .select("id, organization_id, status")
        .eq("id", link["design_id"])
        .limit(1)
        .execute()
    )
    if not design_res.data:
        raise AppError(404, "DESIGN_NOT_FOUND", "Design not found.")
    design = design_res.data[0]
    if design.get("status") == "approved":
        raise AppError(409, "ALREADY_APPROVED", "Design is already approved and locked.")

    now = datetime.now(UTC).isoformat()
    approval_res = (
        sb.table("approvals")
        .insert(
            {
                "organization_id": design["organization_id"],
                "design_id": design["id"],
                "share_link_id": link["id"],
                "client_name": body.client_name.strip(),
                "status": body.status,
                "notes": body.notes,
                "proposal_scene_graph": (
                    body.proposal_scene_graph.model_dump()
                    if body.proposal_scene_graph
                    else None
                ),
                "ip_address": ip_address,
                "user_agent": user_agent,
                "approved_at": now,
            }
        )
        .execute()
    )
    approval_rows = approval_res.data or []
    if not approval_rows:
        raise AppError(500, "APPROVAL_FAILED", "Failed to record approval.")

    if body.status == "approved":
        sb.table("designs").update(
            {"status": "approved", "is_locked": True, "updated_at": now}
        ).eq("id", design["id"]).execute()

    created = approval_rows[0]
    return ApprovalOut(
        id=str(created["id"]),
        design_id=str(created["design_id"]),
        client_name=str(created["client_name"]),
        status=str(created["status"]),  # type: ignore[arg-type]
        approved_at=str(created["approved_at"]),
    )
