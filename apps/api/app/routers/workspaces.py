from typing import Annotated

from fastapi import APIRouter, Depends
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
from app.schemas.auth import (
    UploadFilenameRequest,
    WorkspaceCreateRequest,
    WorkspaceOut,
    WorkspacePatchRequest,
    WorkspaceSummaryOut,
)
from app.schemas.common import ApiResponse, SignedUploadResponse
from app.services import workspace_service

router = APIRouter(prefix="/workspaces", tags=["workspaces"])


@router.post("", response_model=ApiResponse[WorkspaceOut], status_code=201)
def create_workspace(
    body: WorkspaceCreateRequest,
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[WorkspaceOut]:
    """Create an organization and assign the creator as owner."""
    return ApiResponse(data=workspace_service.create_workspace(sb, user, body))


@router.get("", response_model=ApiResponse[list[WorkspaceSummaryOut]])
def list_workspaces(
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[list[WorkspaceSummaryOut]]:
    """List workspaces the current user belongs to."""
    return ApiResponse(data=workspace_service.list_workspaces(sb, user))


@router.get("/current", response_model=ApiResponse[WorkspaceOut])
def read_current_workspace(
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[WorkspaceOut]:
    """Return details for the active workspace."""
    return ApiResponse(data=workspace_service.get_current_workspace(sb, ctx))


@router.patch("/current", response_model=ApiResponse[WorkspaceOut])
def patch_current_workspace(
    body: WorkspacePatchRequest,
    ctx: Annotated[WorkspaceContext, Depends(require_role("owner", "admin"))],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[WorkspaceOut]:
    """Update settings for the active workspace (owner/admin only)."""
    return ApiResponse(data=workspace_service.update_current_workspace(sb, ctx, body))


@router.post("/current/logo-upload-url", response_model=ApiResponse[SignedUploadResponse])
def logo_upload_url(
    body: UploadFilenameRequest,
    ctx: Annotated[WorkspaceContext, Depends(require_role("owner", "admin"))],
    settings: Annotated[Settings, Depends(get_settings)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[SignedUploadResponse]:
    """Create a signed upload URL for the workspace logo (owner/admin only)."""
    return ApiResponse(
        data=workspace_service.create_logo_upload_url(sb, settings, ctx, body)
    )
