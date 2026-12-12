"use client";

import dynamic from "next/dynamic";
import {
  BookmarkPlus,
  Box,
  CheckCircle2,
  ChevronDown,
  CopyPlus,
  Focus,
  GitCompare,
  Grid3X3,
  Lock,
  Maximize2,
  MousePointer,
  Move,
  Plus,
  ReceiptText,
  RefreshCw,
  Rotate3D,
  Ruler,
  Save,
  Share2,
  Sun,
} from "lucide-react";
import { useStudioStore } from "@/stores/studio-store";
import {
  LIGHTING_META,
  PALETTE_SWATCHES,
  VENUE_INFO,
} from "@/features/editor/data";
import type { CameraMode, TransformTool } from "@/features/editor/types";
import { cn } from "@/lib/utils";

const StudioViewportCanvas = dynamic(
  () => import("@/three/StudioViewportCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-studio-surface-lowest text-xs text-studio-on-surface-variant">
        Loading 3D studio scene…
      </div>
    ),
  },
);

const PhotoTo3DCanvas = dynamic(() => import("@/three/PhotoTo3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-studio-surface-lowest text-xs text-studio-on-surface-variant">
      Loading 3D turntable preview…
    </div>
  ),
});

const CAMERA_MODES: readonly { id: CameraMode; label: string }[] = [
  { id: "perspective", label: "Perspective" },
  { id: "top", label: "Top Plan" },
  { id: "walkthrough", label: "Walkthrough" },
];

const TRANSFORM_TOOLS: readonly {
  id: TransformTool;
  label: string;
  Icon: typeof MousePointer;
}[] = [
  { id: "select", label: "Select", Icon: MousePointer },
  { id: "move", label: "Move", Icon: Move },
  { id: "rotate", label: "Rotate", Icon: Rotate3D },
  { id: "scale", label: "Scale", Icon: Maximize2 },
  { id: "measure", label: "Measure", Icon: Ruler },
];

function PhotoTo3DCenterViewport() {
  const renderMode = useStudioStore((s) => s.photoRenderMode);
  const setRenderMode = useStudioStore((s) => s.setPhotoRenderMode);
  const autoTurn = useStudioStore((s) => s.photoAutoTurntable);
  const toggleAutoTurn = useStudioStore((s) => s.togglePhotoAutoTurntable);
  const triggerReset = useStudioStore((s) => s.triggerPhotoCameraReset);
  const setActiveRail = useStudioStore((s) => s.setActiveRail);

  return (
    <main className="relative flex h-full flex-col overflow-hidden rounded-xl border border-studio-outline-variant bg-studio-surface-container">
      <div className="absolute inset-0">
        <PhotoTo3DCanvas />
      </div>

      {/* Top Overlay Toolbar */}
      <header className="pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-2 p-2.5 sm:p-3">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-3 py-1.5">
          <span className="text-xs font-semibold text-studio-on-surface">
            Photo-to-3D Studio
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-studio-success" />
          <span className="font-mono text-[10px] text-studio-on-surface-variant">
            Mesh Ready
          </span>
        </div>

        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1">
          {(
            [
              ["shaded", "Shaded"],
              ["wireframe", "Wireframe"],
              ["split", "Split"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setRenderMode(id)}
              className={cn(
                "cursor-pointer rounded-md px-2.5 py-1 text-[10px] font-semibold transition-colors duration-100",
                renderMode === id
                  ? "bg-studio-surface-high text-studio-primary"
                  : "text-studio-on-surface-variant hover:text-studio-on-surface",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Top-Left Telemetry Cards */}
      <div className="pointer-events-none relative z-10 hidden flex-col gap-2 px-3 sm:flex">
        <div className="pointer-events-auto w-48 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-3 py-2 text-[11px]">
          <div className="flex items-center justify-between py-0.5">
            <span className="text-studio-on-surface-variant">Topology</span>
            <span className="font-mono text-studio-on-surface">Triangle</span>
          </div>
          <div className="flex items-center justify-between py-0.5">
            <span className="text-studio-on-surface-variant">Faces</span>
            <span className="font-mono tabular-nums text-studio-on-surface">
              42,800
            </span>
          </div>
          <div className="flex items-center justify-between py-0.5">
            <span className="text-studio-on-surface-variant">Bounds</span>
            <span className="font-mono tabular-nums text-studio-on-surface">
              4.2 × 4.2 × 3.8m
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex w-48 items-center justify-between rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-3 py-2 text-[11px]">
          <span className="text-studio-on-surface-variant">GLB Certified</span>
          <CheckCircle2
            className="h-3.5 w-3.5 text-studio-success"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Bottom Floating Dock */}
      <div className="pointer-events-none relative z-10 mt-auto flex flex-col gap-2 p-2.5 sm:p-3">
        <div className="pointer-events-auto flex max-w-full items-center justify-start gap-2 overflow-x-auto pb-0.5 sm:justify-center">
          <div className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1">
            <button
              type="button"
              aria-label="Orbit 3D preview"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-studio-surface-high text-studio-primary"
            >
              <Rotate3D className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Toggle auto-turntable"
              aria-pressed={autoTurn}
              onClick={toggleAutoTurn}
              className={cn(
                "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md transition-colors duration-100",
                autoTurn
                  ? "bg-studio-surface-high text-studio-primary"
                  : "text-studio-on-surface-variant hover:bg-studio-surface-high hover:text-studio-on-surface",
              )}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Reset camera"
              onClick={triggerReset}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-studio-on-surface-variant transition-colors duration-100 hover:bg-studio-surface-high hover:text-studio-on-surface"
            >
              <Focus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="mx-1 h-4 w-px bg-studio-outline-variant" />
            <button
              type="button"
              onClick={() => setActiveRail("studio")}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-studio-primary px-3 text-[11px] font-semibold text-studio-on-primary hover:bg-studio-primary-container"
            >
              <CopyPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add to Scene</span>
            </button>
            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[11px] font-medium text-studio-on-surface hover:bg-studio-surface-high"
            >
              <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export function CenterViewport() {
  const activeRail = useStudioStore((s) => s.activeRail);
  const variants = useStudioStore((s) => s.variants);
  const activeVariantId = useStudioStore((s) => s.activeVariantId);
  const selectVariant = useStudioStore((s) => s.selectVariant);
  const createVariant = useStudioStore((s) => s.createVariant);
  const selectedAssetId = useStudioStore((s) => s.selectedAssetId);
  const catalogAssets = useStudioStore((s) => s.catalogAssets);
  const activePaletteId = useStudioStore((s) => s.activePaletteId);
  const syncStatus = useStudioStore((s) => s.syncStatus);
  const syncMessage = useStudioStore((s) => s.syncMessage);
  const saveSceneToBackend = useStudioStore((s) => s.saveSceneToBackend);
  const setPalette = useStudioStore((s) => s.setPalette);
  const cameraMode = useStudioStore((s) => s.cameraMode);
  const setCameraMode = useStudioStore((s) => s.setCameraMode);
  const activeTool = useStudioStore((s) => s.activeTool);
  const setActiveTool = useStudioStore((s) => s.setActiveTool);
  const activeLighting = useStudioStore((s) => s.activeLighting);
  const setLighting = useStudioStore((s) => s.setLighting);
  const snapToGrid = useStudioStore((s) => s.snapToGrid);
  const toggleSnapToGrid = useStudioStore((s) => s.toggleSnapToGrid);
  const wireframe = useStudioStore((s) => s.viewportWireframe);
  const toggleWireframe = useStudioStore((s) => s.toggleViewportWireframe);
  const allowClientColorSwap = useStudioStore((s) => s.allowClientColorSwap);
  const zoomPercent = useStudioStore((s) => s.zoomPercent);
  const setQuoteModalOpen = useStudioStore((s) => s.setQuoteModalOpen);
  const setShareModalOpen = useStudioStore((s) => s.setShareModalOpen);

  if (activeRail === "photo3d") {
    return <PhotoTo3DCenterViewport />;
  }

  const activeVariant =
    variants.find((v) => v.id === activeVariantId) ?? variants[0];
  const selectedAsset =
    catalogAssets.find((a) => a.id === selectedAssetId) ?? catalogAssets[0];

  const cycleLighting = () => {
    const order = ["daylight", "sunset", "evening"] as const;
    const next = order[(order.indexOf(activeLighting) + 1) % order.length];
    setLighting(next);
  };

  return (
    <main className="relative flex h-full flex-col overflow-hidden rounded-xl border border-studio-outline-variant bg-studio-surface-container">
      {/* Full-Bleed 3D WebGL Canvas */}
      <div className="absolute inset-0">
        <StudioViewportCanvas />
      </div>

      {/* Top Overlay Toolbar */}
      <header className="pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-2 p-2.5 sm:p-3">
        {/* Left Project & Variant Dropdown Pill + Save */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const idx = variants.findIndex((v) => v.id === activeVariant.id);
              selectVariant(variants[(idx + 1) % variants.length].id);
            }}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-2.5 text-xs font-medium text-studio-on-surface hover:border-studio-outline sm:h-8 sm:px-3"
          >
            <span className="h-2 w-2 rounded-full bg-studio-success" />
            <span className="font-display text-[12px] sm:text-[13px]">
              {VENUE_INFO.projectTitle}
            </span>
            <span className="text-studio-on-surface-variant">·</span>
            <span
              id="header-variant-badge"
              className="font-mono text-[11px] text-studio-primary"
            >
              {activeVariant.optionLabel}
            </span>
            <ChevronDown
              className="h-3.5 w-3.5 text-studio-on-surface-variant"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => void saveSceneToBackend()}
            disabled={syncStatus === "syncing"}
            className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-2.5 text-[11px] font-medium text-studio-on-surface hover:border-studio-primary disabled:opacity-50 lg:inline-flex"
          >
            <Save className="h-3.5 w-3.5 text-studio-primary" aria-hidden="true" />
            <span>{syncStatus === "syncing" ? "Saving…" : "Save"}</span>
          </button>

          {syncMessage && (
            <span className="hidden rounded-md border border-studio-outline-variant bg-studio-surface-lowest px-2 py-1 font-mono text-[10px] text-studio-on-surface-variant sm:inline-block">
              {syncMessage}
            </span>
          )}
        </div>

        {/* Right Icon Tools + Palette Spheres */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1">
            {CAMERA_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setCameraMode(mode.id)}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1 text-[10px] font-semibold transition-colors duration-100",
                  cameraMode === mode.id
                    ? "bg-studio-surface-high text-studio-primary"
                    : "text-studio-on-surface-variant hover:text-studio-on-surface",
                )}
              >
                {mode.label}
              </button>
            ))}
            <span className="mx-1 h-4 w-px bg-studio-outline-variant" />
            <button
              type="button"
              title="Toggle wireframe"
              aria-label="Toggle wireframe"
              aria-pressed={wireframe}
              onClick={toggleWireframe}
              className={cn(
                "flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-colors duration-100",
                wireframe
                  ? "bg-studio-surface-high text-studio-primary"
                  : "text-studio-on-surface-variant hover:text-studio-on-surface",
              )}
            >
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              title="Toggle venue grid"
              aria-label="Toggle venue grid"
              aria-pressed={snapToGrid}
              onClick={toggleSnapToGrid}
              className={cn(
                "flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-colors duration-100",
                snapToGrid
                  ? "bg-studio-surface-high text-studio-primary"
                  : "text-studio-on-surface-variant hover:text-studio-on-surface",
              )}
            >
              <Grid3X3 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              title="Cycle lighting preset"
              aria-label="Cycle lighting preset"
              onClick={cycleLighting}
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-studio-on-surface-variant transition-colors duration-100 hover:bg-studio-surface-high hover:text-studio-primary"
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* 4 Circular Floral Material Spheres (Matching Reference Top-Right) */}
          <div className="inline-flex items-center gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1">
            {PALETTE_SWATCHES.map((swatch) => {
              const isSelected = activePaletteId === swatch.id;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  title={swatch.label}
                  aria-label={`Apply ${swatch.label} palette`}
                  onClick={() => setPalette(swatch.id)}
                  className={cn(
                    "flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border transition-colors duration-100",
                    isSelected
                      ? "border-studio-primary bg-studio-surface-high"
                      : "border-transparent hover:border-studio-outline",
                  )}
                >
                  <span
                    className={cn("h-3.5 w-3.5 rounded-full", swatch.swatchClass)}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Top-Left Compact Telemetry Card (hidden on very small phones to keep 3D viewport unobstructed) */}
      <div className="pointer-events-none relative z-10 hidden flex-col gap-2 px-3 sm:flex">
        <div className="pointer-events-auto w-52 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-3 py-2 text-[11px]">
          <div className="flex items-center justify-between py-0.5">
            <span className="text-studio-on-surface-variant">Footprint</span>
            <span className="font-mono tabular-nums text-studio-on-surface">
              {VENUE_INFO.dimensionsLabel}
            </span>
          </div>
          <div className="flex items-center justify-between py-0.5">
            <span className="text-studio-on-surface-variant">Selected</span>
            <span className="truncate pl-2 font-medium text-studio-on-surface">
              {selectedAsset.name}
            </span>
          </div>
          <div className="flex items-center justify-between py-0.5">
            <span className="text-studio-on-surface-variant">Estimate</span>
            <span className="font-mono tabular-nums text-studio-primary">
              ${activeVariant.quoteUsd.toLocaleString("en-US")}
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex w-52 items-center justify-between rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-3 py-2 text-[11px]">
          <span className="text-studio-on-surface-variant">
            Client Color Swap
          </span>
          {allowClientColorSwap ? (
            <CheckCircle2
              className="h-3.5 w-3.5 text-studio-success"
              aria-hidden="true"
            />
          ) : (
            <Lock
              className="h-3.5 w-3.5 text-studio-on-surface-variant"
              aria-hidden="true"
            />
          )}
        </div>
      </div>

      {/* Bottom Floating Dock + Status Strip */}
      <div className="pointer-events-none relative z-10 mt-auto flex flex-col gap-2 p-2.5 sm:p-3">
        <div className="pointer-events-auto flex max-w-full items-center justify-start gap-2 overflow-x-auto pb-0.5 md:justify-center md:overflow-visible">
          {/* Left-Center Dock: Transform Tools + Variant Switcher */}
          <div className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1">
            {TRANSFORM_TOOLS.map(({ id, label, Icon }) => {
              const isSelected = activeTool === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={`${label} tool`}
                  title={label}
                  aria-pressed={isSelected}
                  onClick={() => setActiveTool(id)}
                  className={cn(
                    "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md transition-colors duration-100",
                    isSelected
                      ? "bg-studio-surface-high text-studio-primary"
                      : "text-studio-on-surface-variant hover:bg-studio-surface-high hover:text-studio-on-surface",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </button>
              );
            })}

            <span className="mx-1 h-4 w-px bg-studio-outline-variant" />

            <div
              role="region"
              aria-label="Design variants"
              className="inline-flex items-center gap-1"
            >
              {variants.slice(-3).map((variant) => {
                const isSelected = variant.id === activeVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => selectVariant(variant.id)}
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-medium transition-colors duration-100",
                      isSelected
                        ? "border-studio-primary bg-studio-surface-high text-studio-on-surface"
                        : "border-transparent text-studio-on-surface-variant hover:bg-studio-surface-high hover:text-studio-on-surface",
                    )}
                  >
                    <span
                      className={cn(
                        "font-semibold",
                        isSelected && "text-studio-primary",
                      )}
                    >
                      {variant.shortLabel}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums text-studio-on-surface-variant">
                      {variant.shortQuote}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                title="Create new variant"
                aria-label="Create new variant"
                onClick={createVariant}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-dashed border-studio-outline text-studio-on-surface-variant transition-colors duration-100 hover:border-studio-primary hover:text-studio-primary"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right-Center Dock: Compare / Quote / Share */}
          <div className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1">
            <button
              type="button"
              title="Cycle variations"
              aria-label="Variations"
              onClick={() => {
                const idx = variants.findIndex(
                  (v) => v.id === activeVariant.id,
                );
                selectVariant(variants[(idx + 1) % variants.length].id);
              }}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-studio-on-surface-variant transition-colors duration-100 hover:bg-studio-surface-high hover:text-studio-on-surface"
            >
              <GitCompare className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              title="View quotation"
              aria-label="Quote"
              onClick={() => setQuoteModalOpen(true)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-studio-on-surface-variant transition-colors duration-100 hover:bg-studio-surface-high hover:text-studio-on-surface"
            >
              <ReceiptText className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              title="Share with client"
              aria-label="Share with client"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-studio-primary text-studio-on-primary transition-colors duration-100 hover:bg-studio-primary-container"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Subtle Viewport Footer Readout */}
        <div className="flex items-center justify-between px-1 font-mono text-[10px] tabular-nums text-studio-on-surface-variant">
          <div className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-studio-success" />
            <span>
              3D Live Render · {LIGHTING_META[activeLighting].readout} ·{" "}
              {zoomPercent}%
            </span>
          </div>
          <span>{VENUE_INFO.placedCount} Placed Assets</span>
        </div>
      </div>
    </main>
  );
}
