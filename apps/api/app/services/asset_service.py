import uuid
from pathlib import Path

from supabase import Client

from app.core.auth import WorkspaceContext
from app.core.config import Settings
from app.core.errors import AppError
from app.core.security import is_valid_glb_magic
from app.schemas.assets import (
    AssetCategoryOut,
    AssetCompleteRequest,
    AssetDetailOut,
    AssetListOut,
    AssetOut,
    AssetPatchRequest,
    AssetUploadUrlOut,
    AssetUploadUrlRequest,
    ThumbnailUploadUrlRequest,
)
from app.schemas.common import SignedUploadResponse
from app.services.storage_service import (
    create_signed_read_url,
    create_signed_upload,
    download_storage_bytes,
)

ALLOWED_GLB_MIME_TYPES = {
    "model/gltf-binary",
    "application/octet-stream",
}


def _to_asset_out(row: dict[str, object]) -> AssetOut:
    return AssetOut(
        id=str(row["id"]),
        organization_id=str(row["organization_id"]) if row.get("organization_id") else None,
        category_id=str(row["category_id"]) if row.get("category_id") else None,
        name=str(row["name"]),
        description=str(row["description"]) if row.get("description") else None,
        status=str(row["status"]),  # type: ignore[arg-type]
        storage_path=str(row["storage_path"]),
        thumbnail_url=str(row["thumbnail_path"]) if row.get("thumbnail_path") else None,
        size_bytes=int(row.get("size_bytes") or 0),  # type: ignore[arg-type]
        width_m=float(row.get("width_m") or 1.0),  # type: ignore[arg-type]
        depth_m=float(row.get("depth_m") or 1.0),  # type: ignore[arg-type]
        height_m=float(row.get("height_m") or 1.0),  # type: ignore[arg-type]
        price_usd=int(row.get("price_usd") or 0),  # type: ignore[arg-type]
        triangle_count=int(row.get("triangle_count") or 0),  # type: ignore[arg-type]
        shape=str(row.get("shape") or "mandap"),
    )


def list_asset_categories(sb: Client) -> list[AssetCategoryOut]:
    """List curated asset categories ordered for the Studio drawer."""
    res = sb.table("asset_categories").select("*").order("sort_order").execute()
    return [
        AssetCategoryOut(
            id=str(row["id"]),
            slug=str(row["slug"]),
            name=str(row["name"]),
            sort_order=int(row.get("sort_order") or 0),
        )
        for row in (res.data or [])
    ]


def list_assets(
    sb: Client,
    ctx: WorkspaceContext,
    category_id: str | None = None,
    search: str | None = None,
    page: int = 1,
    limit: int = 12,
) -> AssetListOut:
    """List ready catalog & workspace assets (never exposing test assets)."""
    query = (
        sb.table("assets")
        .select("*")
        .eq("status", "ready")
        .eq("is_test_asset", False)
        .or_(f"organization_id.is.null,organization_id.eq.{ctx.workspace_id}")
    )
    if category_id:
        query = query.eq("category_id", category_id)
    if search:
        query = query.ilike("name", f"%{search.strip()}%")

    res = query.order("created_at", desc=True).execute()
    all_rows = [_to_asset_out(r) for r in (res.data or [])]
    total = len(all_rows)
    start = max(0, (page - 1) * limit)
    items = all_rows[start : start + limit]
    return AssetListOut(items=items, total=total, page=page, limit=limit)


def _get_workspace_asset_row(sb: Client, ctx: WorkspaceContext, asset_id: str) -> dict[str, object]:
    res = (
        sb.table("assets")
        .select("*")
        .eq("id", asset_id)
        .or_(f"organization_id.is.null,organization_id.eq.{ctx.workspace_id}")
        .limit(1)
        .execute()
    )
    rows = res.data or []
    if not rows:
        raise AppError(404, "ASSET_NOT_FOUND", "Asset not found.")
    return rows[0]


def get_asset_detail(
    sb: Client,
    settings: Settings,
    ctx: WorkspaceContext,
    asset_id: str,
) -> AssetDetailOut:
    """Return asset metadata and a 15-minute signed GLB download URL."""
    row = _get_workspace_asset_row(sb, ctx, asset_id)
    out = _to_asset_out(row)
    signed_url = (
        create_signed_read_url(sb, settings, out.storage_path)
        if out.status == "ready"
        else None
    )
    return AssetDetailOut(
        **out.model_dump(),
        glb_signed_url=signed_url,
        signed_url_expires_in_seconds=settings.signed_url_ttl_seconds,
    )


def create_asset_upload_url(
    sb: Client,
    settings: Settings,
    ctx: WorkspaceContext,
    body: AssetUploadUrlRequest,
) -> AssetUploadUrlOut:
    """Validate .glb extension/size, create pending row, and return signed upload URL."""
    ext = Path(body.filename).suffix.lower()
    if ext != ".glb":
        raise AppError(400, "INVALID_FILE_TYPE", "Only .glb 3D assets are supported.")
    if body.content_type not in ALLOWED_GLB_MIME_TYPES:
        raise AppError(400, "INVALID_MIME_TYPE", "Unsupported MIME type for .glb upload.")
    if body.size_bytes > settings.max_glb_size_bytes:
        raise AppError(413, "FILE_TOO_LARGE", "GLB file exceeds 50 MB limit.")

    asset_id = str(uuid.uuid4())
    storage_path = f"assets/{ctx.workspace_id}/{asset_id}/model.glb"
    asset_name = (body.name or Path(body.filename).stem).strip()[:120]

    sb.table("assets").insert(
        {
            "id": asset_id,
            "organization_id": ctx.workspace_id,
            "category_id": body.category_id,
            "name": asset_name,
            "status": "pending",
            "storage_path": storage_path,
            "size_bytes": body.size_bytes,
            "is_test_asset": False,
            "created_by": ctx.user.user_id,
        }
    ).execute()

    signed_url = create_signed_upload(sb, settings, storage_path)
    return AssetUploadUrlOut(
        asset_id=asset_id,
        signed_upload_url=signed_url,
        path=storage_path,
        expires_in_seconds=settings.signed_url_ttl_seconds,
    )


def complete_asset_upload(
    sb: Client,
    settings: Settings,
    ctx: WorkspaceContext,
    asset_id: str,
    body: AssetCompleteRequest,
) -> AssetOut:
    """Verify uploaded object size & glTF magic bytes, then mark asset ready."""
    row = _get_workspace_asset_row(sb, ctx, asset_id)
    if str(row.get("organization_id") or "") != ctx.workspace_id:
        raise AppError(403, "FORBIDDEN", "Cannot finalize asset outside your workspace.")

    storage_path = str(row["storage_path"])
    raw_bytes = download_storage_bytes(sb, settings, storage_path)

    if len(raw_bytes) > settings.max_glb_size_bytes:
        raise AppError(413, "FILE_TOO_LARGE", "Uploaded GLB file exceeds 50 MB limit.")
    if not is_valid_glb_magic(raw_bytes):
        raise AppError(400, "INVALID_GLB_MAGIC", "Uploaded file is not a valid binary glTF (.glb).")

    updated = (
        sb.table("assets")
        .update(
            {
                "status": "ready",
                "size_bytes": len(raw_bytes),
                "width_m": body.width_m,
                "depth_m": body.depth_m,
                "height_m": body.height_m,
                "triangle_count": body.triangle_count,
                "price_usd": body.price_usd,
            }
        )
        .eq("id", asset_id)
        .eq("organization_id", ctx.workspace_id)
        .execute()
    )
    rows = updated.data or []
    return _to_asset_out(rows[0] if rows else row)


def create_thumbnail_upload_url(
    sb: Client,
    settings: Settings,
    ctx: WorkspaceContext,
    asset_id: str,
    body: ThumbnailUploadUrlRequest,
) -> SignedUploadResponse:
    """Generate a signed upload URL for a browser-captured R3F thumbnail."""
    row = _get_workspace_asset_row(sb, ctx, asset_id)
    if str(row.get("organization_id") or "") != ctx.workspace_id:
        raise AppError(403, "FORBIDDEN", "Cannot modify asset outside your workspace.")

    ext = Path(body.filename).suffix.lower() or ".png"
    path = f"assets/{ctx.workspace_id}/{asset_id}/thumbnail{ext}"
    signed_url = create_signed_upload(sb, settings, path)

    sb.table("assets").update({"thumbnail_path": path}).eq("id", asset_id).execute()

    return SignedUploadResponse(
        signed_upload_url=signed_url,
        path=path,
        expires_in_seconds=settings.signed_url_ttl_seconds,
    )


def update_asset(
    sb: Client,
    ctx: WorkspaceContext,
    asset_id: str,
    body: AssetPatchRequest,
) -> AssetOut:
    """Update editable asset metadata within the workspace."""
    row = _get_workspace_asset_row(sb, ctx, asset_id)
    if str(row.get("organization_id") or "") != ctx.workspace_id:
        raise AppError(403, "FORBIDDEN", "Cannot edit global catalog asset.")

    updates = body.model_dump(exclude_none=True)
    if updates:
        res = (
            sb.table("assets")
            .update(updates)
            .eq("id", asset_id)
            .eq("organization_id", ctx.workspace_id)
            .execute()
        )
        if res.data:
            return _to_asset_out(res.data[0])
    return _to_asset_out(row)


def archive_asset(sb: Client, ctx: WorkspaceContext, asset_id: str) -> AssetOut:
    """Soft-delete an asset by setting status='archived' (never deletes Storage files)."""
    row = _get_workspace_asset_row(sb, ctx, asset_id)
    if str(row.get("organization_id") or "") != ctx.workspace_id:
        raise AppError(403, "FORBIDDEN", "Cannot archive global catalog asset.")

    res = (
        sb.table("assets")
        .update({"status": "archived"})
        .eq("id", asset_id)
        .eq("organization_id", ctx.workspace_id)
        .execute()
    )
    rows = res.data or []
    return _to_asset_out(rows[0] if rows else {**row, "status": "archived"})
