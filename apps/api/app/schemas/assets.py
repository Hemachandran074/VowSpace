from typing import Literal

from pydantic import BaseModel, Field


class AssetCategoryOut(BaseModel):
    """3D asset catalog category."""

    id: str
    slug: str
    name: str
    sort_order: int


class AssetOut(BaseModel):
    """3D asset summary for catalog grids."""

    id: str
    organization_id: str | None = None
    category_id: str | None = None
    name: str
    description: str | None = None
    status: Literal["pending", "ready", "archived"]
    storage_path: str
    thumbnail_url: str | None = None
    size_bytes: int
    width_m: float
    depth_m: float
    height_m: float
    price_usd: int
    triangle_count: int
    shape: str


class AssetListOut(BaseModel):
    """Paginated asset catalog response."""

    items: list[AssetOut]
    total: int
    page: int
    limit: int


class AssetDetailOut(AssetOut):
    """Asset detail including short-lived signed GLB URL."""

    glb_signed_url: str | None = None
    signed_url_expires_in_seconds: int = 900


class AssetUploadUrlRequest(BaseModel):
    """Request body for POST /assets/upload-url (.glb only, <= 50 MB)."""

    filename: str = Field(min_length=5, max_length=180)
    size_bytes: int = Field(gt=0, le=52_428_800)
    content_type: str = Field(min_length=1, max_length=100)
    category_id: str | None = None
    name: str | None = Field(default=None, max_length=120)


class AssetUploadUrlOut(BaseModel):
    """Signed upload target for direct browser-to-Storage GLB upload."""

    asset_id: str
    signed_upload_url: str
    path: str
    expires_in_seconds: int = 900


class AssetCompleteRequest(BaseModel):
    """Calibration metadata finalized after Storage upload succeeds."""

    width_m: float = Field(gt=0, le=50)
    depth_m: float = Field(gt=0, le=50)
    height_m: float = Field(gt=0, le=50)
    triangle_count: int = Field(ge=0, le=2_000_000)
    price_usd: int = Field(ge=0, default=0)


class AssetPatchRequest(BaseModel):
    """Editable asset catalog metadata."""

    name: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=500)
    category_id: str | None = None
    width_m: float | None = Field(default=None, gt=0, le=50)
    depth_m: float | None = Field(default=None, gt=0, le=50)
    height_m: float | None = Field(default=None, gt=0, le=50)
    price_usd: int | None = Field(default=None, ge=0)


class ThumbnailUploadUrlRequest(BaseModel):
    """Thumbnail upload request for an existing asset."""

    filename: str = Field(min_length=5, max_length=180)
    content_type: str = Field(pattern=r"^image/(png|jpeg|webp)$")
