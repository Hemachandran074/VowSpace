from typing import Annotated

from fastapi import APIRouter, Depends, Header, Request
from supabase import Client

from app.core.config import Settings, get_settings
from app.core.deps import get_admin_db
from app.schemas.common import ApiResponse
from app.schemas.studio import ApprovalOut, PortalApproveRequest, PortalDesignOut
from app.services import studio_service

router = APIRouter(prefix="/portal", tags=["portal"])


@router.get("/{token}", response_model=ApiResponse[PortalDesignOut])
def read_portal_design(
    token: str,
    settings: Annotated[Settings, Depends(get_settings)],
    sb: Annotated[Client, Depends(get_admin_db)],
    x_portal_pin: Annotated[str | None, Header(alias="X-Portal-Pin")] = None,
) -> ApiResponse[PortalDesignOut]:
    """Public token-gated endpoint returning the client portal scene."""
    return ApiResponse(
        data=studio_service.get_portal_design(sb, settings, token, pin=x_portal_pin)
    )


@router.post("/{token}/approve", response_model=ApiResponse[ApprovalOut], status_code=201)
def approve_portal_design(
    token: str,
    body: PortalApproveRequest,
    request: Request,
    sb: Annotated[Client, Depends(get_admin_db)],
) -> ApiResponse[ApprovalOut]:
    """Public client approval or change-request submission with immutable audit trail."""
    forwarded_for = request.headers.get("x-forwarded-for")
    ip_address = (
        forwarded_for.split(",")[0].strip()
        if forwarded_for
        else (request.client.host if request.client else None)
    )
    user_agent = request.headers.get("user-agent")
    return ApiResponse(
        data=studio_service.submit_portal_approval(
            sb,
            token,
            body,
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )
