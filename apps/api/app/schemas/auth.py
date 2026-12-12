from typing import Literal

from pydantic import BaseModel, Field

from app.core.auth import WorkspaceRole


class UserProfileOut(BaseModel):
    """Current authenticated user profile."""

    user_id: str
    email: str | None = None
    display_name: str | None = None
    phone: str | None = None
    avatar_url: str | None = None


class WorkspaceSummaryOut(BaseModel):
    """Workspace membership entry returned by /me and /workspaces."""

    id: str
    name: str
    role: WorkspaceRole
    unit_preference: Literal["metric", "imperial"] = "metric"
    default_currency: str = "USD"


class MeOut(BaseModel):
    """Bootstrap payload returned immediately after login."""

    user: UserProfileOut
    workspaces: list[WorkspaceSummaryOut]


class MePatchRequest(BaseModel):
    """Editable profile fields for PATCH /me."""

    display_name: str | None = Field(default=None, max_length=120)
    phone: str | None = Field(default=None, max_length=32)
    avatar_url: str | None = Field(default=None, max_length=500)


class UploadFilenameRequest(BaseModel):
    """File metadata for requesting a signed avatar or logo upload URL."""

    filename: str = Field(min_length=1, max_length=180)
    content_type: str = Field(pattern=r"^image/(png|jpeg|webp)$")


class WorkspaceCreateRequest(BaseModel):
    """Create a new workspace/organization on first login."""

    name: str = Field(min_length=2, max_length=120)
    unit_preference: Literal["metric", "imperial"] = "metric"
    default_currency: str = Field(default="USD", min_length=3, max_length=8)


class WorkspaceOut(BaseModel):
    """Active workspace details."""

    id: str
    name: str
    logo_url: str | None = None
    phone: str | None = None
    address: str | None = None
    gst_number: str | None = None
    default_currency: str = "USD"
    unit_preference: Literal["metric", "imperial"] = "metric"
    plan: str = "starter"
    role: WorkspaceRole


class WorkspacePatchRequest(BaseModel):
    """Editable workspace fields for owner/admin."""

    name: str | None = Field(default=None, min_length=2, max_length=120)
    logo_url: str | None = Field(default=None, max_length=500)
    phone: str | None = Field(default=None, max_length=32)
    address: str | None = Field(default=None, max_length=300)
    gst_number: str | None = Field(default=None, max_length=40)
    default_currency: str | None = Field(default=None, min_length=3, max_length=8)
    unit_preference: Literal["metric", "imperial"] | None = None
