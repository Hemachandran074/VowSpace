from typing import Annotated

from fastapi import APIRouter, Depends
from supabase import Client

from app.core.auth import WorkspaceContext, get_workspace_context
from app.core.deps import get_admin_db
from app.schemas.common import ApiResponse
from app.schemas.studio import (
    DesignCreateRequest,
    DesignOut,
    DesignSceneOut,
    DesignScenePutRequest,
    ShareLinkCreatedOut,
    ShareLinkCreateRequest,
    ShareLinkOut,
)
from app.services import studio_service

router = APIRouter(tags=["designs"])


@router.get("/events/{event_id}/designs", response_model=ApiResponse[list[DesignOut]])
def list_event_designs(
    event_id: str,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[list[DesignOut]]:
    """List designs for an event."""
    return ApiResponse(data=studio_service.list_event_designs(sb, ctx, event_id))


@router.post(
    "/events/{event_id}/designs",
    response_model=ApiResponse[DesignOut],
    status_code=201,
)
def create_event_design(
    event_id: str,
    body: DesignCreateRequest,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[DesignOut]:
    """Create a design iteration for an event."""
    return ApiResponse(data=studio_service.create_event_design(sb, ctx, event_id, body))


@router.get("/designs/{design_id}", response_model=ApiResponse[DesignOut])
def read_design(
    design_id: str,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[DesignOut]:
    """Read design metadata."""
    return ApiResponse(data=studio_service.get_design(sb, ctx, design_id))


@router.get("/designs/{design_id}/scene", response_model=ApiResponse[DesignSceneOut])
def read_design_scene(
    design_id: str,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[DesignSceneOut]:
    """Load the declarative JSON scene graph for a design."""
    return ApiResponse(data=studio_service.get_design_scene(sb, ctx, design_id))


@router.put("/designs/{design_id}/scene", response_model=ApiResponse[DesignSceneOut])
def put_design_scene(
    design_id: str,
    body: DesignScenePutRequest,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[DesignSceneOut]:
    """Save or autosave the declarative JSON scene graph."""
    return ApiResponse(data=studio_service.save_design_scene(sb, ctx, design_id, body))


@router.post(
    "/designs/{design_id}/share-links",
    response_model=ApiResponse[ShareLinkCreatedOut],
    status_code=201,
)
def create_share_link(
    design_id: str,
    body: ShareLinkCreateRequest,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[ShareLinkCreatedOut]:
    """Create a token-hashed client share link with optional PIN."""
    return ApiResponse(data=studio_service.create_share_link(sb, ctx, design_id, body))


@router.get("/designs/{design_id}/share-links", response_model=ApiResponse[list[ShareLinkOut]])
def list_share_links(
    design_id: str,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[list[ShareLinkOut]]:
    """List share links issued for a design."""
    return ApiResponse(data=studio_service.list_share_links(sb, ctx, design_id))


@router.delete("/share-links/{link_id}", response_model=ApiResponse[ShareLinkOut])
def revoke_share_link(
    link_id: str,
    ctx: Annotated[WorkspaceContext, Depends(get_workspace_context)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[ShareLinkOut]:
    """Revoke a client share link immediately."""
    return ApiResponse(data=studio_service.revoke_share_link(sb, ctx, link_id))
