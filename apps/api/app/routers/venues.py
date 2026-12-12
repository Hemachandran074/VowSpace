from typing import Annotated

from fastapi import APIRouter, Depends
from supabase import Client

from app.core.auth import WorkspaceContext, get_workspace_context
from app.core.deps import get_admin_db
from app.schemas.common import ApiResponse
from app.schemas.studio import VenueCreateRequest, VenueOut, VenuePatchRequest
from app.services import studio_service

router = APIRouter(prefix="/venues", tags=["venues"])


@router.get("", response_model=ApiResponse[list[VenueOut]])
def list_venues(
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[list[VenueOut]]:
    """List parametric venues in the active workspace."""
    return ApiResponse(data=studio_service.list_venues(sb, ctx))


@router.post("", response_model=ApiResponse[VenueOut], status_code=201)
def create_venue(
    body: VenueCreateRequest,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[VenueOut]:
    """Create a parametric venue."""
    return ApiResponse(data=studio_service.create_venue(sb, ctx, body))


@router.get("/{venue_id}", response_model=ApiResponse[VenueOut])
def read_venue(
    venue_id: str,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[VenueOut]:
    """Get a single parametric venue."""
    return ApiResponse(data=studio_service.get_venue(sb, ctx, venue_id))


@router.patch("/{venue_id}", response_model=ApiResponse[VenueOut])
def patch_venue(
    venue_id: str,
    body: VenuePatchRequest,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[VenueOut]:
    """Update venue dimensions, lighting preset, or structural elements."""
    return ApiResponse(data=studio_service.update_venue(sb, ctx, venue_id, body))
