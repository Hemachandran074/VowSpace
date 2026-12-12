from typing import Annotated

from fastapi import APIRouter, Depends, Query
from supabase import Client

from app.core.auth import (
    AuthenticatedUser,
    WorkspaceContext,
    get_current_user,
    get_workspace_context,
    require_role,
)
from app.core.config import Settings, get_settings
from app.core.deps import get_admin_db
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
from app.schemas.common import ApiResponse, SignedUploadResponse
from app.services import asset_service

router = APIRouter(tags=["assets"])


@router.get("/asset-categories", response_model=ApiResponse[list[AssetCategoryOut]])
def list_asset_categories(
    _user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[list[AssetCategoryOut]]:
    """List available 3D asset categories."""
    return ApiResponse(data=asset_service.list_asset_categories(sb))


@router.get("/assets", response_model=ApiResponse[AssetListOut])
def list_assets(
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
    category_id: str | None = None,
    search: str | None = None,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=12, ge=1, le=50),
) -> ApiResponse[AssetListOut]:
    """List ready catalog and workspace 3D assets."""
    return ApiResponse(
        data=asset_service.list_assets(
            sb,
            ctx,
            category_id=category_id,
            search=search,
            page=page,
            limit=limit,
        )
    )


@router.post("/assets/upload-url", response_model=ApiResponse[AssetUploadUrlOut], status_code=201)
def create_asset_upload_url(
    body: AssetUploadUrlRequest,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    settings: Annotated[Settings, Depends(get_settings)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[AssetUploadUrlOut]:
    """Create a pending .glb asset record and signed Storage upload URL."""
    return ApiResponse(
        data=asset_service.create_asset_upload_url(sb, settings, ctx, body)
    )


@router.post("/assets/{asset_id}/complete", response_model=ApiResponse[AssetOut])
def complete_asset_upload(
    asset_id: str,
    body: AssetCompleteRequest,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    settings: Annotated[Settings, Depends(get_settings)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[AssetOut]:
    """Verify uploaded .glb object magic bytes and size, then mark ready."""
    return ApiResponse(
        data=asset_service.complete_asset_upload(sb, settings, ctx, asset_id, body)
    )


@router.post(
    "/assets/{asset_id}/thumbnail-upload-url",
    response_model=ApiResponse[SignedUploadResponse],
)
def create_thumbnail_upload_url(
    asset_id: str,
    body: ThumbnailUploadUrlRequest,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    settings: Annotated[Settings, Depends(get_settings)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[SignedUploadResponse]:
    """Create a signed upload URL for a browser-captured 3D thumbnail."""
    return ApiResponse(
        data=asset_service.create_thumbnail_upload_url(sb, settings, ctx, asset_id, body)
    )


@router.get("/assets/{asset_id}", response_model=ApiResponse[AssetDetailOut])
def read_asset(
    asset_id: str,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    settings: Annotated[Settings, Depends(get_settings)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[AssetDetailOut]:
    """Fetch asset details and a 15-minute signed GLB download URL."""
    return ApiResponse(
        data=asset_service.get_asset_detail(sb, settings, ctx, asset_id)
    )


@router.patch("/assets/{asset_id}", response_model=ApiResponse[AssetOut])
def patch_asset(
    asset_id: str,
    body: AssetPatchRequest,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[AssetOut]:
    """Update editable metadata on a workspace 3D asset."""
    return ApiResponse(data=asset_service.update_asset(sb, ctx, asset_id, body))


@router.delete("/assets/{asset_id}", response_model=ApiResponse[AssetOut])
def delete_asset(
    asset_id: str,
    ctx: Annotated[WorkspaceContext, Depends(require_role("owner", "admin"))],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[AssetOut]:
    """Archive a workspace 3D asset (owner/admin only)."""
    return ApiResponse(data=asset_service.archive_asset(sb, ctx, asset_id))
