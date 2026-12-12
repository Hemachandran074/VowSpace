import type { components } from "@vowspace/api-types";
import { z } from "zod";
import { apiFetch, type ApiResult } from "@/lib/api";

type Schemas = components["schemas"];

export type MeOut = Schemas["MeOut"];
export type WorkspaceOut = Schemas["WorkspaceOut"];
export type AssetCategoryOut = Schemas["AssetCategoryOut"];
export type AssetOut = Schemas["AssetOut"];
export type AssetListOut = Schemas["AssetListOut"];
export type AssetDetailOut = Schemas["AssetDetailOut"];
export type AssetUploadUrlOut = Schemas["AssetUploadUrlOut"];
export type VenueOut = Schemas["VenueOut"];
export type DesignOut = Schemas["DesignOut"];
export type DesignSceneOut = Schemas["DesignSceneOut"];
export type SceneGraph = Schemas["SceneGraph"];
export type ShareLinkOut = Schemas["ShareLinkOut"];
export type ShareLinkCreatedOut = Schemas["ShareLinkCreatedOut"];
export type PortalDesignOut = Schemas["PortalDesignOut"];
export type ApprovalOut = Schemas["ApprovalOut"];

export const SceneGraphSchema = z.object({
  schema_version: z.number().int().min(1),
  active_variant_id: z.string().default("A"),
  palette_id: z.enum(["marigold", "blush", "ivory", "sky"]).default("marigold"),
  lighting_preset: z.enum(["daylight", "sunset", "evening"]).default("evening"),
  snap_to_grid: z.boolean().default(true),
  allow_client_color_swap: z.boolean().default(true),
  variants: z
    .array(
      z.object({
        id: z.string(),
        option_label: z.string(),
        palette_id: z.enum(["marigold", "blush", "ivory", "sky"]).default("marigold"),
        lighting: z.enum(["daylight", "sunset", "evening"]).default("evening"),
        quote_usd: z.number().int().nonnegative().default(0),
      }),
    )
    .default([]),
  objects: z
    .array(
      z.object({
        instance_id: z.string(),
        asset_id: z.string(),
        position: z.tuple([z.number(), z.number(), z.number()]),
        rotation: z.tuple([z.number(), z.number(), z.number()]),
        scale: z.tuple([z.number(), z.number(), z.number()]).default([1, 1, 1]),
        material_overrides: z.record(z.string(), z.unknown()).default({}),
        allow_client_edit: z.boolean().default(false),
      }),
    )
    .default([]),
  saved_cameras: z.array(z.record(z.string(), z.unknown())).default([]),
});

export function fetchMe(accessToken: string): Promise<ApiResult<MeOut>> {
  return apiFetch<MeOut>("/me", { accessToken });
}

export function createWorkspace(
  accessToken: string,
  payload: Schemas["WorkspaceCreateRequest"],
): Promise<ApiResult<WorkspaceOut>> {
  return apiFetch<WorkspaceOut>("/workspaces", {
    method: "POST",
    accessToken,
    body: JSON.stringify(payload),
  });
}

export function fetchAssetCategories(
  accessToken: string,
): Promise<ApiResult<AssetCategoryOut[]>> {
  return apiFetch<AssetCategoryOut[]>("/asset-categories", { accessToken });
}

export function fetchAssets(
  accessToken: string,
  workspaceId: string,
  params: {
    category_id?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {},
): Promise<ApiResult<AssetListOut>> {
  const qs = new URLSearchParams();
  if (params.category_id) qs.set("category_id", params.category_id);
  if (params.search) qs.set("search", params.search);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return apiFetch<AssetListOut>(`/assets${suffix}`, {
    accessToken,
    workspaceId,
  });
}

export function fetchAssetDetail(
  accessToken: string,
  workspaceId: string,
  assetId: string,
): Promise<ApiResult<AssetDetailOut>> {
  return apiFetch<AssetDetailOut>(`/assets/${assetId}`, {
    accessToken,
    workspaceId,
  });
}

export function requestAssetUploadUrl(
  accessToken: string,
  workspaceId: string,
  payload: Schemas["AssetUploadUrlRequest"],
): Promise<ApiResult<AssetUploadUrlOut>> {
  return apiFetch<AssetUploadUrlOut>("/assets/upload-url", {
    method: "POST",
    accessToken,
    workspaceId,
    body: JSON.stringify(payload),
  });
}

export async function uploadFileToSignedUrl(
  signedUploadUrl: string,
  file: File,
): Promise<boolean> {
  const res = await fetch(signedUploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type || "model/gltf-binary",
    },
    body: file,
  });
  return res.ok;
}

export function completeAssetUpload(
  accessToken: string,
  workspaceId: string,
  assetId: string,
  payload: Schemas["AssetCompleteRequest"],
): Promise<ApiResult<AssetOut>> {
  return apiFetch<AssetOut>(`/assets/${assetId}/complete`, {
    method: "POST",
    accessToken,
    workspaceId,
    body: JSON.stringify(payload),
  });
}

export function patchVenue(
  accessToken: string,
  workspaceId: string,
  venueId: string,
  payload: Schemas["VenuePatchRequest"],
): Promise<ApiResult<VenueOut>> {
  return apiFetch<VenueOut>(`/venues/${venueId}`, {
    method: "PATCH",
    accessToken,
    workspaceId,
    body: JSON.stringify(payload),
  });
}

export function fetchDesignScene(
  accessToken: string,
  workspaceId: string,
  designId: string,
): Promise<ApiResult<DesignSceneOut>> {
  return apiFetch<DesignSceneOut>(`/designs/${designId}/scene`, {
    accessToken,
    workspaceId,
  });
}

export function saveDesignScene(
  accessToken: string,
  workspaceId: string,
  designId: string,
  sceneGraph: SceneGraph,
): Promise<ApiResult<DesignSceneOut>> {
  return apiFetch<DesignSceneOut>(`/designs/${designId}/scene`, {
    method: "PUT",
    accessToken,
    workspaceId,
    body: JSON.stringify({ scene_graph: sceneGraph }),
  });
}

export function createShareLink(
  accessToken: string,
  workspaceId: string,
  designId: string,
  payload: Schemas["ShareLinkCreateRequest"],
): Promise<ApiResult<ShareLinkCreatedOut>> {
  return apiFetch<ShareLinkCreatedOut>(`/designs/${designId}/share-links`, {
    method: "POST",
    accessToken,
    workspaceId,
    body: JSON.stringify(payload),
  });
}

export function listShareLinks(
  accessToken: string,
  workspaceId: string,
  designId: string,
): Promise<ApiResult<ShareLinkOut[]>> {
  return apiFetch<ShareLinkOut[]>(`/designs/${designId}/share-links`, {
    accessToken,
    workspaceId,
  });
}

export function revokeShareLink(
  accessToken: string,
  workspaceId: string,
  linkId: string,
): Promise<ApiResult<ShareLinkOut>> {
  return apiFetch<ShareLinkOut>(`/share-links/${linkId}`, {
    method: "DELETE",
    accessToken,
    workspaceId,
  });
}

export function fetchPortalDesign(
  token: string,
  pin?: string,
): Promise<ApiResult<PortalDesignOut>> {
  return apiFetch<PortalDesignOut>(`/portal/${encodeURIComponent(token)}`, {
    headers: pin ? { "X-Portal-Pin": pin } : undefined,
  });
}

export function submitPortalApproval(
  token: string,
  payload: Schemas["PortalApproveRequest"],
): Promise<ApiResult<ApprovalOut>> {
  return apiFetch<ApprovalOut>(
    `/portal/${encodeURIComponent(token)}/approve`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}
