export type RailDestination =
  | "studio"
  | "photo3d"
  | "library"
  | "lighting"
  | "portal"
  | "quote";

export type MobilePane = "toolkit" | "viewer" | "assets";

export type InspectorTab = "scene" | "photo3d";

export type FloralPaletteId = "marigold" | "blush" | "ivory" | "sky";

export type LightingPresetId = "daylight" | "sunset" | "evening";

export type CameraMode = "perspective" | "top" | "walkthrough";

export type TransformTool = "select" | "move" | "rotate" | "scale" | "measure";

export type AssetCategoryFilter = "all" | "mandaps" | "florals" | "seating";

export type AssetBadgeTone = "primary" | "secondary" | "tertiary";

export type PhotoCaptureTab = "single" | "multi";

export type PhotoMeshQuality = "standard" | "ultra2k" | "ultra4k";

export type PhotoRenderMode = "shaded" | "wireframe" | "split";

export type PhotoLibraryFilter = "all" | "photos" | "catalog";

export interface PaletteSwatch {
  id: FloralPaletteId;
  label: string;
  swatchClass: string;
}

export interface DesignVariant {
  id: string;
  optionLabel: string;
  shortLabel: string;
  quoteUsd: number;
  shortQuote: string;
  paletteId: FloralPaletteId;
  lighting: LightingPresetId;
}

export interface StudioAsset {
  id: string;
  name: string;
  fullTitle: string;
  badge: string;
  badgeTone: AssetBadgeTone;
  category: Exclude<AssetCategoryFilter, "all">;
  sizeLabel: string;
  priceUsd: number;
  widthM: number;
  depthM: number;
  heightM: number;
  shape: "mandap" | "arch" | "chandelier" | "table" | "backdrop" | "pillar";
  trisLabel?: string;
  ageLabel?: string;
  sourceKind?: "custom" | "catalog";
}
