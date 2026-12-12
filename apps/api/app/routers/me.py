from typing import Annotated

from fastapi import APIRouter, Depends
from supabase import Client

from app.core.auth import AuthenticatedUser, get_current_user
from app.core.config import Settings, get_settings
from app.core.deps import get_admin_db
from app.schemas.auth import (
    MeOut,
    MePatchRequest,
    UploadFilenameRequest,
    UserProfileOut,
)
from app.schemas.common import ApiResponse, SignedUploadResponse
from app.services import workspace_service

router = APIRouter(prefix="/me", tags=["me"])


@router.get("", response_model=ApiResponse[MeOut])
def read_me(
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[MeOut]:
    """Return authenticated user profile and workspace memberships."""
    return ApiResponse(data=workspace_service.get_me(sb, user))


@router.patch("", response_model=ApiResponse[UserProfileOut])
def patch_me(
    body: MePatchRequest,
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[UserProfileOut]:
    """Update profile fields for the authenticated user."""
    return ApiResponse(data=workspace_service.update_me(sb, user, body))


@router.post("/avatar-upload-url", response_model=ApiResponse[SignedUploadResponse])
def avatar_upload_url(
    body: UploadFilenameRequest,
    user: Annotated[AuthenticatedUser, Depends(get_current_user)],
    settings: Annotated[Settings, Depends(get_settings)],
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[SignedUploadResponse]:
    """Create a signed upload URL for a user avatar image."""
    return ApiResponse(
        data=workspace_service.create_avatar_upload_url(sb, settings, user, body)
    )
