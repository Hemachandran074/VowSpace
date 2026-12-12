from typing import Any, Literal

from pydantic import BaseModel, Field

LightingPreset = Literal["daylight", "sunset", "evening"]
FloralPalette = Literal["marigold", "blush", "ivory", "sky"]


class VenueOut(BaseModel):
    """Parametric wedding venue dimensions in meters."""

    id: str
    event_id: str | None = None
    name: str
    length_m: float
    width_m: float
    height_m: float
    capacity: int
    is_outdoor_lawn: bool
    lighting_preset: LightingPreset
    elements_json: list[dict[str, Any]] = Field(default_factory=list)


class VenueCreateRequest(BaseModel):
    """Create a parametric venue."""

    event_id: str | None = None
    name: str = Field(min_length=2, max_length=120)
    length_m: float = Field(gt=1, le=200)
    width_m: float = Field(gt=1, le=200)
    height_m: float = Field(gt=2, le=50)
    capacity: int = Field(gt=0, le=10000, default=200)
    is_outdoor_lawn: bool = False
    lighting_preset: LightingPreset = "evening"


class VenuePatchRequest(BaseModel):
    """Update venue parameters or structural elements."""

    name: str | None = Field(default=None, min_length=2, max_length=120)
    length_m: float | None = Field(default=None, gt=1, le=200)
    width_m: float | None = Field(default=None, gt=1, le=200)
    height_m: float | None = Field(default=None, gt=2, le=50)
    capacity: int | None = Field(default=None, gt=0, le=10000)
    is_outdoor_lawn: bool | None = None
    lighting_preset: LightingPreset | None = None
    elements_json: list[dict[str, Any]] | None = None


class SceneObject(BaseModel):
    """Single placed 3D catalog asset inside a declarative scene graph."""

    instance_id: str
    asset_id: str
    position: tuple[float, float, float]
    rotation: tuple[float, float, float]
    scale: tuple[float, float, float] = (1.0, 1.0, 1.0)
    material_overrides: dict[str, Any] = Field(default_factory=dict)
    allow_client_edit: bool = False


class SceneVariant(BaseModel):
    """Saved design variation (e.g. Option A Marigold)."""

    id: str
    option_label: str
    palette_id: FloralPalette = "marigold"
    lighting: LightingPreset = "evening"
    quote_usd: int = 0


class SceneGraph(BaseModel):
    """Declarative JSONB scene graph persisted on designs."""

    schema_version: int = Field(default=1, ge=1)
    active_variant_id: str = "A"
    palette_id: FloralPalette = "marigold"
    lighting_preset: LightingPreset = "evening"
    snap_to_grid: bool = True
    allow_client_color_swap: bool = True
    variants: list[SceneVariant] = Field(default_factory=list)
    objects: list[SceneObject] = Field(default_factory=list)
    saved_cameras: list[dict[str, Any]] = Field(default_factory=list)


class DesignOut(BaseModel):
    """Design metadata."""

    id: str
    event_id: str | None = None
    venue_id: str | None = None
    title: str
    version_number: int
    type: Literal["master", "proposal"]
    status: Literal["draft", "shared", "approved"]
    is_locked: bool


class DesignCreateRequest(BaseModel):
    """Create a design iteration for an event."""

    title: str = Field(min_length=1, max_length=120)
    venue_id: str | None = None
    scene_graph: SceneGraph = Field(default_factory=SceneGraph)


class DesignSceneOut(BaseModel):
    """Design scene JSON payload."""

    design_id: str
    status: Literal["draft", "shared", "approved"]
    scene_graph: SceneGraph
    updated_at: str


class DesignScenePutRequest(BaseModel):
    """Autosave or manual save target for PUT /designs/{id}/scene."""

    scene_graph: SceneGraph


class ShareLinkCreateRequest(BaseModel):
    """Create a token-hashed share link for the client portal."""

    expires_in_days: int = Field(default=14, ge=1, le=90)
    pin: str | None = Field(default=None, pattern=r"^\d{4,6}$")
    allow_client_color_swap: bool = True


class ShareLinkOut(BaseModel):
    """Share link metadata (never returns token_hash or pin_hash)."""

    id: str
    design_id: str
    allow_client_color_swap: bool
    has_pin: bool
    expires_at: str
    is_revoked: bool
    created_at: str


class ShareLinkCreatedOut(ShareLinkOut):
    """Returned once upon creation with the raw share token."""

    token: str
    portal_path: str


class PortalDesignOut(BaseModel):
    """Public client portal payload returned by GET /portal/{token}."""

    design_id: str
    title: str
    status: Literal["draft", "shared", "approved"]
    allow_client_color_swap: bool
    pin_required: bool
    pin_verified: bool
    venue: VenueOut | None = None
    scene_graph: SceneGraph | None = None
    asset_signed_urls: dict[str, str] = Field(default_factory=dict)


class PortalApproveRequest(BaseModel):
    """Client approval or change-request payload."""

    client_name: str = Field(min_length=2, max_length=120)
    status: Literal["approved", "changes_requested"] = "approved"
    pin: str | None = Field(default=None, pattern=r"^\d{4,6}$")
    notes: str | None = Field(default=None, max_length=1000)
    proposal_scene_graph: SceneGraph | None = None


class ApprovalOut(BaseModel):
    """Immutable approval audit record."""

    id: str
    design_id: str
    client_name: str
    status: Literal["approved", "changes_requested"]
    approved_at: str
