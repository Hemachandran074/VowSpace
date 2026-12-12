import { create } from "zustand";
import { INITIAL_VARIANTS, CATALOG_ASSETS } from "@/features/editor/data";
import type {
  AssetCategoryFilter,
  CameraMode,
  DesignVariant,
  FloralPaletteId,
  InspectorTab,
  LightingPresetId,
  MobilePane,
  PhotoCaptureTab,
  PhotoLibraryFilter,
  PhotoMeshQuality,
  PhotoRenderMode,
  RailDestination,
  StudioAsset,
  TransformTool,
} from "@/features/editor/types";
import {
  completeAssetUpload,
  createShareLink,
  fetchAssets,
  fetchDesignScene,
  fetchMe,
  listShareLinks,
  requestAssetUploadUrl,
  revokeShareLink,
  saveDesignScene,
  SceneGraphSchema,
  uploadFileToSignedUrl,
  type AssetOut,
  type SceneGraph,
  type ShareLinkOut,
} from "@/lib/studio-api";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";

function mapApiAssetToStudioAsset(item: AssetOut): StudioAsset {
  const shape = (
    ["mandap", "arch", "chandelier", "table", "backdrop", "pillar"].includes(
      item.shape,
    )
      ? item.shape
      : "mandap"
  ) as StudioAsset["shape"];

  const category: StudioAsset["category"] =
    shape === "arch" || shape === "pillar"
      ? "florals"
      : shape === "table"
        ? "seating"
        : "mandaps";

  return {
    id: item.id,
    name: item.name,
    fullTitle: item.name,
    badge: shape.toUpperCase(),
    badgeTone:
      category === "florals"
        ? "secondary"
        : category === "seating"
          ? "tertiary"
          : "primary",
    category,
    sizeLabel: `${item.width_m.toFixed(1)}m`,
    priceUsd: item.price_usd,
    widthM: item.width_m,
    depthM: item.depth_m,
    heightM: item.height_m,
    shape,
    trisLabel: `${Math.max(1, Math.round(item.triangle_count / 1000))}k`,
    ageLabel: "Just now",
    sourceKind: item.organization_id ? "custom" : "catalog",
  };
}

interface StudioState {
  activeRail: RailDestination;
  inspectorTab: InspectorTab;
  selectedAssetId: string;
  activePaletteId: FloralPaletteId;
  activeLighting: LightingPresetId;
  cameraMode: CameraMode;
  activeTool: TransformTool;
  viewportWireframe: boolean;
  zoomPercent: number;

  snapToGrid: boolean;
  allowClientColorSwap: boolean;
  autoSyncQuotation: boolean;

  variants: DesignVariant[];
  activeVariantId: string;
  catalogAssets: StudioAsset[];

  assetSearch: string;
  assetCategory: AssetCategoryFilter;
  assetPage: number;

  shareModalOpen: boolean;
  quoteModalOpen: boolean;
  mobilePane: MobilePane;
  mobileRailOpen: boolean;

  // Backend integration state
  syncStatus: "local" | "syncing" | "synced" | "error";
  syncMessage: string | null;
  accessToken: string | null;
  workspaceId: string | null;
  designId: string | null;
  shareLinks: ShareLinkOut[];
  latestShareUrl: string | null;

  // Photo-to-3D mode state
  photoCaptureTab: PhotoCaptureTab;
  photoAssetCategory: "mandap" | "floral-arch" | "stage" | "entrance";
  photoMeshQuality: PhotoMeshQuality;
  photoRenderMode: PhotoRenderMode;
  photoSeparateFloral: boolean;
  photoPbrMaps: boolean;
  photoAutoTurntable: boolean;
  photoCameraResetTick: number;
  photoLibraryFilter: PhotoLibraryFilter;
  photoSelectedAssetId: string;

  setActiveRail: (rail: RailDestination) => void;
  setInspectorTab: (tab: InspectorTab) => void;
  selectAsset: (assetId: string) => void;
  setPalette: (paletteId: FloralPaletteId) => void;
  setLighting: (lighting: LightingPresetId) => void;
  setCameraMode: (mode: CameraMode) => void;
  setActiveTool: (tool: TransformTool) => void;
  toggleViewportWireframe: () => void;
  toggleSnapToGrid: () => void;
  toggleClientColorSwap: () => void;
  toggleAutoSyncQuotation: () => void;
  selectVariant: (variantId: string) => void;
  createVariant: () => void;
  setAssetSearch: (query: string) => void;
  setAssetCategory: (category: AssetCategoryFilter) => void;
  setAssetPage: (page: number) => void;
  setShareModalOpen: (open: boolean) => void;
  setQuoteModalOpen: (open: boolean) => void;
  setMobilePane: (pane: MobilePane) => void;
  toggleMobileRail: () => void;

  hydrateWorkspace: (designIdParam?: string | null) => Promise<void>;
  saveSceneToBackend: () => Promise<void>;
  uploadGlbAsset: (file: File) => Promise<void>;
  issueShareLink: (pin: string | null, allowColorSwap: boolean) => Promise<string>;
  revokeShareLinkById: (linkId: string) => Promise<void>;

  setPhotoCaptureTab: (tab: PhotoCaptureTab) => void;
  setPhotoAssetCategory: (
    cat: "mandap" | "floral-arch" | "stage" | "entrance",
  ) => void;
  setPhotoMeshQuality: (quality: PhotoMeshQuality) => void;
  setPhotoRenderMode: (mode: PhotoRenderMode) => void;
  togglePhotoSeparateFloral: () => void;
  togglePhotoPbrMaps: () => void;
  togglePhotoAutoTurntable: () => void;
  triggerPhotoCameraReset: () => void;
  setPhotoLibraryFilter: (filter: PhotoLibraryFilter) => void;
  selectPhotoAsset: (assetId: string) => void;
}

export const useStudioStore = create<StudioState>((set, get) => ({
  activeRail: "studio",
  inspectorTab: "scene",
  selectedAssetId: "lotus-mandap",
  activePaletteId: "marigold",
  activeLighting: "evening",
  cameraMode: "perspective",
  activeTool: "select",
  viewportWireframe: false,
  zoomPercent: 100,

  snapToGrid: true,
  allowClientColorSwap: true,
  autoSyncQuotation: false,

  variants: [...INITIAL_VARIANTS],
  activeVariantId: "A",
  catalogAssets: [...CATALOG_ASSETS],

  assetSearch: "",
  assetCategory: "all",
  assetPage: 1,

  shareModalOpen: false,
  quoteModalOpen: false,
  mobilePane: "viewer",
  mobileRailOpen: true,

  syncStatus: "local",
  syncMessage: null,
  accessToken: null,
  workspaceId: null,
  designId: null,
  shareLinks: [],
  latestShareUrl: null,

  photoCaptureTab: "single",
  photoAssetCategory: "mandap",
  photoMeshQuality: "ultra2k",
  photoRenderMode: "shaded",
  photoSeparateFloral: true,
  photoPbrMaps: true,
  photoAutoTurntable: false,
  photoCameraResetTick: 0,
  photoLibraryFilter: "all",
  photoSelectedAssetId: "lotus-mandap",

  setActiveRail: (rail) =>
    set((state) => ({
      activeRail: rail,
      quoteModalOpen: rail === "quote" ? true : state.quoteModalOpen,
      shareModalOpen: rail === "portal" ? true : state.shareModalOpen,
      mobilePane:
        rail === "library"
          ? "assets"
          : rail === "lighting"
            ? "viewer"
            : state.mobilePane,
    })),

  setInspectorTab: (tab) => set({ inspectorTab: tab }),
  selectAsset: (assetId) => set({ selectedAssetId: assetId }),

  setPalette: (paletteId) =>
    set((state) => ({
      activePaletteId: paletteId,
      variants: state.variants.map((variant) =>
        variant.id === state.activeVariantId
          ? { ...variant, paletteId }
          : variant,
      ),
    })),

  setLighting: (lighting) =>
    set((state) => ({
      activeLighting: lighting,
      variants: state.variants.map((variant) =>
        variant.id === state.activeVariantId
          ? { ...variant, lighting }
          : variant,
      ),
    })),

  setCameraMode: (cameraMode) => set({ cameraMode }),
  setActiveTool: (activeTool) => set({ activeTool }),
  toggleViewportWireframe: () =>
    set((s) => ({ viewportWireframe: !s.viewportWireframe })),

  toggleSnapToGrid: () => set((s) => ({ snapToGrid: !s.snapToGrid })),
  toggleClientColorSwap: () =>
    set((s) => ({ allowClientColorSwap: !s.allowClientColorSwap })),
  toggleAutoSyncQuotation: () =>
    set((s) => ({ autoSyncQuotation: !s.autoSyncQuotation })),

  selectVariant: (variantId) =>
    set((state) => {
      const target = state.variants.find((v) => v.id === variantId);
      if (!target) return state;
      return {
        activeVariantId: target.id,
        activePaletteId: target.paletteId,
        activeLighting: target.lighting,
      };
    }),

  createVariant: () =>
    set((state) => {
      const nextLetter = String.fromCharCode(65 + state.variants.length);
      const quoteUsd = 15400 + state.variants.length * 450;
      const newVariant: DesignVariant = {
        id: nextLetter,
        optionLabel: `Option ${nextLetter}`,
        shortLabel: `${nextLetter} · Sky Linen`,
        quoteUsd,
        shortQuote: `$${(quoteUsd / 1000).toFixed(1)}k`,
        paletteId: "sky",
        lighting: state.activeLighting,
      };
      return {
        variants: [...state.variants, newVariant],
        activeVariantId: newVariant.id,
        activePaletteId: newVariant.paletteId,
      };
    }),

  setAssetSearch: (assetSearch) => set({ assetSearch, assetPage: 1 }),
  setAssetCategory: (assetCategory) => set({ assetCategory, assetPage: 1 }),
  setAssetPage: (assetPage) => set({ assetPage }),
  setShareModalOpen: (shareModalOpen) => set({ shareModalOpen }),
  setQuoteModalOpen: (quoteModalOpen) => set({ quoteModalOpen }),
  setMobilePane: (mobilePane) => set({ mobilePane }),
  toggleMobileRail: () =>
    set((s) => ({ mobileRailOpen: !s.mobileRailOpen })),

  hydrateWorkspace: async (designIdParam) => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      set({ syncStatus: "local" });
      return;
    }

    try {
      const supabase = createSupabaseClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        set({ syncStatus: "local" });
        return;
      }

      set({ syncStatus: "syncing", accessToken: token });
      const meRes = await fetchMe(token);
      if (meRes.error || !meRes.data) {
        set({ syncStatus: "local" });
        return;
      }

      const firstWorkspace = meRes.data.workspaces[0];
      if (!firstWorkspace) {
        set({ syncStatus: "local" });
        return;
      }

      const workspaceId = firstWorkspace.id;
      const assetsRes = await fetchAssets(token, workspaceId, { limit: 48 });
      const loadedAssets =
        assetsRes.data && assetsRes.data.items.length > 0
          ? assetsRes.data.items.map(mapApiAssetToStudioAsset)
          : [...CATALOG_ASSETS];

      set({
        workspaceId,
        catalogAssets: loadedAssets,
        syncStatus: "synced",
      });

      if (designIdParam) {
        const sceneRes = await fetchDesignScene(token, workspaceId, designIdParam);
        if (sceneRes.data) {
          const parsed = SceneGraphSchema.safeParse(sceneRes.data.scene_graph);
          if (parsed.success) {
            const g = parsed.data;
            set({
              designId: designIdParam,
              activeVariantId: g.active_variant_id,
              activePaletteId: g.palette_id,
              activeLighting: g.lighting_preset,
              snapToGrid: g.snap_to_grid,
              allowClientColorSwap: g.allow_client_color_swap,
            });
          }
        }
        const linksRes = await listShareLinks(token, workspaceId, designIdParam);
        if (linksRes.data) {
          set({ shareLinks: linksRes.data });
        }
      }
    } catch {
      set({ syncStatus: "local" });
    }
  },

  saveSceneToBackend: async () => {
    const state = get();
    const graph: SceneGraph = {
      schema_version: 1,
      active_variant_id: state.activeVariantId,
      palette_id: state.activePaletteId,
      lighting_preset: state.activeLighting,
      snap_to_grid: state.snapToGrid,
      allow_client_color_swap: state.allowClientColorSwap,
      variants: state.variants.map((v) => ({
        id: v.id,
        option_label: v.optionLabel,
        palette_id: v.paletteId,
        lighting: v.lighting,
        quote_usd: v.quoteUsd,
      })),
      objects: [
        {
          instance_id: "primary-mandap",
          asset_id: state.selectedAssetId,
          position: [0, 0, -2.5],
          rotation: [0, 0, 0],
          scale: [1, 1, 1],
          material_overrides: { palette: state.activePaletteId },
          allow_client_edit: state.allowClientColorSwap,
        },
      ],
      saved_cameras: [],
    };

    if (state.accessToken && state.workspaceId && state.designId) {
      set({ syncStatus: "syncing", syncMessage: null });
      const res = await saveDesignScene(
        state.accessToken,
        state.workspaceId,
        state.designId,
        graph,
      );
      if (res.error) {
        set({ syncStatus: "error", syncMessage: res.error.message });
        return;
      }
      set({ syncStatus: "synced", syncMessage: "Saved to Supabase" });
      return;
    }

    if (typeof window !== "undefined") {
      window.localStorage.setItem("vowspace:local-scene", JSON.stringify(graph));
    }
    set({ syncStatus: "local", syncMessage: "Saved locally" });
  },

  uploadGlbAsset: async (file) => {
    const state = get();
    if (!file.name.toLowerCase().endsWith(".glb")) {
      set({ syncMessage: "Only .glb 3D files are supported." });
      return;
    }

    if (state.accessToken && state.workspaceId) {
      set({ syncStatus: "syncing", syncMessage: `Uploading ${file.name}…` });
      const urlRes = await requestAssetUploadUrl(
        state.accessToken,
        state.workspaceId,
        {
          filename: file.name,
          size_bytes: file.size,
          content_type: file.type || "model/gltf-binary",
        },
      );
      if (urlRes.error || !urlRes.data) {
        set({
          syncStatus: "error",
          syncMessage: urlRes.error?.message || "Failed to request upload URL.",
        });
        return;
      }

      const uploaded = await uploadFileToSignedUrl(
        urlRes.data.signed_upload_url,
        file,
      );
      if (!uploaded) {
        set({ syncStatus: "error", syncMessage: "Direct storage upload failed." });
        return;
      }

      const doneRes = await completeAssetUpload(
        state.accessToken,
        state.workspaceId,
        urlRes.data.asset_id,
        {
          width_m: 3.0,
          depth_m: 3.0,
          height_m: 3.2,
          triangle_count: 24000,
          price_usd: 1500,
        },
      );
      if (doneRes.error || !doneRes.data) {
        set({
          syncStatus: "error",
          syncMessage:
            doneRes.error?.message || "GLB verification failed (glTF header).",
        });
        return;
      }

      const newAsset = mapApiAssetToStudioAsset(doneRes.data);
      set((s) => ({
        catalogAssets: [newAsset, ...s.catalogAssets],
        selectedAssetId: newAsset.id,
        syncStatus: "synced",
        syncMessage: `${newAsset.name} uploaded & verified`,
      }));
      return;
    }

    const localAsset: StudioAsset = {
      id: `local-${Date.now()}`,
      name: file.name.replace(/\.glb$/i, ""),
      fullTitle: file.name,
      badge: "CUSTOM",
      badgeTone: "primary",
      category: "mandaps",
      sizeLabel: "3.0m",
      priceUsd: 1500,
      widthM: 3.0,
      depthM: 3.0,
      heightM: 3.2,
      shape: "mandap",
      trisLabel: "24k",
      ageLabel: "Just now",
      sourceKind: "custom",
    };
    set((s) => ({
      catalogAssets: [localAsset, ...s.catalogAssets],
      selectedAssetId: localAsset.id,
      syncMessage: "Added locally (sign in to upload .glb to Storage)",
    }));
  },

  issueShareLink: async (pin, allowColorSwap) => {
    const state = get();
    const origin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

    if (state.accessToken && state.workspaceId && state.designId) {
      const res = await createShareLink(
        state.accessToken,
        state.workspaceId,
        state.designId,
        {
          expires_in_days: 14,
          pin: pin || null,
          allow_client_color_swap: allowColorSwap,
        },
      );
      if (res.data) {
        const portalUrl = `${origin}${res.data.portal_path}`;
        set((s) => ({
          shareLinks: [res.data!, ...s.shareLinks],
          latestShareUrl: portalUrl,
        }));
        return portalUrl;
      }
    }

    const demoUrl = `${origin}/portal/demo`;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        "vowspace:portal-demo",
        JSON.stringify({
          paletteId: state.activePaletteId,
          lighting: state.activeLighting,
          allowClientColorSwap: allowColorSwap,
          pin: pin || null,
        }),
      );
    }
    set({ latestShareUrl: demoUrl });
    return demoUrl;
  },

  revokeShareLinkById: async (linkId) => {
    const state = get();
    if (!state.accessToken || !state.workspaceId) return;
    const res = await revokeShareLink(state.accessToken, state.workspaceId, linkId);
    if (res.data) {
      set((s) => ({
        shareLinks: s.shareLinks.map((l) => (l.id === linkId ? res.data! : l)),
      }));
    }
  },

  setPhotoCaptureTab: (photoCaptureTab) => set({ photoCaptureTab }),
  setPhotoAssetCategory: (photoAssetCategory) => set({ photoAssetCategory }),
  setPhotoMeshQuality: (photoMeshQuality) => set({ photoMeshQuality }),
  setPhotoRenderMode: (photoRenderMode) => set({ photoRenderMode }),
  togglePhotoSeparateFloral: () =>
    set((s) => ({ photoSeparateFloral: !s.photoSeparateFloral })),
  togglePhotoPbrMaps: () => set((s) => ({ photoPbrMaps: !s.photoPbrMaps })),
  togglePhotoAutoTurntable: () =>
    set((s) => ({ photoAutoTurntable: !s.photoAutoTurntable })),
  triggerPhotoCameraReset: () =>
    set((s) => ({ photoCameraResetTick: s.photoCameraResetTick + 1 })),
  setPhotoLibraryFilter: (photoLibraryFilter) => set({ photoLibraryFilter }),
  selectPhotoAsset: (photoSelectedAssetId) => set({ photoSelectedAssetId }),
}));
