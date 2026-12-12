"use client";

import { useRef, useState } from "react";
import {
  ChevronDown,
  ImagePlus,
  Layers,
  Share2,
  Sparkles,
  Upload,
} from "lucide-react";
import { useStudioStore } from "@/stores/studio-store";
import {
  LIGHTING_META,
  PALETTE_SWATCHES,
  VENUE_INFO,
} from "@/features/editor/data";
import type { LightingPresetId } from "@/features/editor/types";
import { cn } from "@/lib/utils";

function StudioToggleRow({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-studio-on-surface-variant">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={cn(
          "relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-100",
          checked ? "bg-studio-primary" : "bg-studio-surface-highest",
        )}
      >
        <span
          className={cn(
            "inline-block h-3 w-3 rounded-full transition-transform duration-100",
            checked
              ? "translate-x-3.5 bg-studio-on-primary"
              : "translate-x-0.5 bg-studio-on-surface",
          )}
        />
      </button>
    </div>
  );
}

function Photo3DInspectorBody() {
  const captureTab = useStudioStore((s) => s.photoCaptureTab);
  const setCaptureTab = useStudioStore((s) => s.setPhotoCaptureTab);
  const category = useStudioStore((s) => s.photoAssetCategory);
  const setCategory = useStudioStore((s) => s.setPhotoAssetCategory);
  const quality = useStudioStore((s) => s.photoMeshQuality);
  const setQuality = useStudioStore((s) => s.setPhotoMeshQuality);
  const separateFloral = useStudioStore((s) => s.photoSeparateFloral);
  const toggleFloral = useStudioStore((s) => s.togglePhotoSeparateFloral);
  const pbrMaps = useStudioStore((s) => s.photoPbrMaps);
  const togglePbrMaps = useStudioStore((s) => s.togglePhotoPbrMaps);
  const triggerReset = useStudioStore((s) => s.triggerPhotoCameraReset);

  return (
    <aside
      aria-label="AI Photo-to-3D settings"
      className="flex h-full w-full flex-col justify-between rounded-xl border border-studio-outline-variant bg-studio-surface-low p-3"
    >
      <div className="flex flex-col gap-3 overflow-y-auto pr-0.5">
        <div
          role="tablist"
          aria-label="Capture mode"
          className="grid grid-cols-2 gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={captureTab === "single"}
            onClick={() => setCaptureTab("single")}
            className={cn(
              "cursor-pointer rounded-md py-1.5 text-[11px] font-semibold transition-colors duration-100",
              captureTab === "single"
                ? "bg-studio-surface-high text-studio-on-surface"
                : "text-studio-on-surface-variant hover:text-studio-on-surface",
            )}
          >
            Single Photo
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={captureTab === "multi"}
            onClick={() => setCaptureTab("multi")}
            className={cn(
              "cursor-pointer rounded-md py-1.5 text-[11px] font-semibold transition-colors duration-100",
              captureTab === "multi"
                ? "bg-studio-surface-high text-studio-on-surface"
                : "text-studio-on-surface-variant hover:text-studio-on-surface",
            )}
          >
            Multi-View
          </button>
        </div>

        <section className="flex items-center justify-between rounded-lg border border-studio-outline-variant bg-studio-surface-container px-3 py-2">
          <div>
            <p className="text-xs font-semibold text-studio-on-surface">
              VowMesh 2.5
            </p>
            <p className="text-[11px] text-studio-on-surface-variant">
              Drapes, garlands &amp; carved pillars
            </p>
          </div>
          <ChevronDown
            className="h-4 w-4 text-studio-on-surface-variant"
            aria-hidden="true"
          />
        </section>

        {captureTab === "single" ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-studio-outline bg-studio-surface-lowest px-4 py-6 text-center">
              <Upload
                className="h-5 w-5 text-studio-on-surface-variant"
                aria-hidden="true"
              />
              <p className="text-xs font-medium text-studio-on-surface">
                Click / Drag &amp; Drop
              </p>
              <p className="font-mono text-[10px] text-studio-on-surface-variant">
                mandap_ref_01.jpg · 4.2 MB
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-medium text-studio-on-surface-variant">
                Category
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ["mandap", "Mandap"],
                    ["floral-arch", "Floral Arch"],
                    ["stage", "Stage"],
                    ["entrance", "Entrance"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCategory(id)}
                    className={cn(
                      "cursor-pointer rounded-md border py-1.5 text-[11px] font-medium transition-colors duration-100",
                      category === id
                        ? "border-studio-primary bg-studio-surface-high text-studio-on-surface"
                        : "border-studio-outline-variant bg-studio-surface-lowest text-studio-on-surface-variant hover:text-studio-on-surface",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-medium text-studio-on-surface-variant">
                Mesh Quality
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1">
                {(
                  [
                    ["standard", "Standard"],
                    ["ultra2k", "Ultra 2K"],
                    ["ultra4k", "Ultra 4K"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setQuality(id)}
                    className={cn(
                      "cursor-pointer rounded-md py-1 text-[10px] font-semibold transition-colors duration-100",
                      quality === id
                        ? "bg-studio-surface-high text-studio-primary"
                        : "text-studio-on-surface-variant hover:text-studio-on-surface",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <StudioToggleRow
                label="Separate Floral Layer"
                checked={separateFloral}
                onToggle={toggleFloral}
              />
              <StudioToggleRow
                label="PBR Silk & Wood Maps"
                checked={pbrMaps}
                onToggle={togglePbrMaps}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-studio-outline bg-studio-surface-lowest p-5 text-center">
            <ImagePlus className="h-5 w-5 text-studio-primary" />
            <p className="text-xs font-medium text-studio-on-surface">
              Upload 2–4 Angles
            </p>
            <p className="text-[11px] text-studio-on-surface-variant">
              Add front, side, and detail photos for tighter 360° reconstruction.
            </p>
          </div>
        )}
      </div>

      <footer className="flex flex-col gap-2 border-t border-studio-outline-variant pt-3">
        <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-studio-on-surface-variant">
          <span>Est. 45s</span>
          <span className="text-studio-primary">12 AI Credits</span>
        </div>
        <button
          type="button"
          onClick={triggerReset}
          className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-studio-primary px-4 text-xs font-semibold text-studio-on-primary transition-colors duration-100 hover:bg-studio-primary-container"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Generate 3D Asset</span>
        </button>
      </footer>
    </aside>
  );
}

export function LeftInspectorPanel() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [subTab, setSubTab] = useState<"layout" | "materials" | "rules">(
    "layout",
  );
  const activeRail = useStudioStore((s) => s.activeRail);
  const setActiveRail = useStudioStore((s) => s.setActiveRail);
  const inspectorTab = useStudioStore((s) => s.inspectorTab);
  const setInspectorTab = useStudioStore((s) => s.setInspectorTab);
  const selectedAssetId = useStudioStore((s) => s.selectedAssetId);
  const catalogAssets = useStudioStore((s) => s.catalogAssets);
  const activePaletteId = useStudioStore((s) => s.activePaletteId);
  const setPalette = useStudioStore((s) => s.setPalette);
  const activeLighting = useStudioStore((s) => s.activeLighting);
  const setLighting = useStudioStore((s) => s.setLighting);
  const snapToGrid = useStudioStore((s) => s.snapToGrid);
  const toggleSnapToGrid = useStudioStore((s) => s.toggleSnapToGrid);
  const allowClientColorSwap = useStudioStore((s) => s.allowClientColorSwap);
  const toggleClientColorSwap = useStudioStore((s) => s.toggleClientColorSwap);
  const autoSyncQuotation = useStudioStore((s) => s.autoSyncQuotation);
  const toggleAutoSyncQuotation = useStudioStore(
    (s) => s.toggleAutoSyncQuotation,
  );
  const variants = useStudioStore((s) => s.variants);
  const activeVariantId = useStudioStore((s) => s.activeVariantId);
  const setShareModalOpen = useStudioStore((s) => s.setShareModalOpen);

  if (activeRail === "photo3d") {
    return <Photo3DInspectorBody />;
  }

  const selectedAsset =
    catalogAssets.find((item) => item.id === selectedAssetId) ??
    catalogAssets[0];
  const activeVariant =
    variants.find((v) => v.id === activeVariantId) ?? variants[0];

  const lightingKeys: LightingPresetId[] = ["daylight", "sunset", "evening"];

  return (
    <aside
      aria-label="Scene and asset inspector"
      className="flex h-full w-full flex-col justify-between rounded-xl border border-studio-outline-variant bg-studio-surface-low p-3"
    >
      <div className="flex flex-col gap-3 overflow-y-auto pr-0.5">
        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Inspector modes"
          className="grid grid-cols-2 gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1"
        >
          <button
            role="tab"
            id="tab-scene"
            type="button"
            aria-selected={inspectorTab === "scene"}
            aria-controls="panel-scene"
            onClick={() => setInspectorTab("scene")}
            className={cn(
              "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] font-semibold transition-colors duration-100",
              inspectorTab === "scene"
                ? "bg-studio-surface-high text-studio-on-surface"
                : "text-studio-on-surface-variant hover:text-studio-on-surface",
            )}
          >
            <Layers className="h-3.5 w-3.5 text-studio-primary" />
            <span>Scene</span>
          </button>
          <button
            role="tab"
            id="tab-photo3d"
            type="button"
            aria-selected={inspectorTab === "photo3d"}
            aria-controls="panel-photo3d"
            onClick={() => setInspectorTab("photo3d")}
            className={cn(
              "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] font-semibold transition-colors duration-100",
              inspectorTab === "photo3d"
                ? "bg-studio-surface-high text-studio-on-surface"
                : "text-studio-on-surface-variant hover:text-studio-on-surface",
            )}
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span>Photo to 3D</span>
          </button>
        </div>

        {/* Sub-navigation underline tabs */}
        <div className="grid grid-cols-3 border-b border-studio-outline-variant text-[11px] font-medium">
          {(
            [
              ["layout", "Layout"],
              ["materials", "Materials"],
              ["rules", "Rules"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={cn(
                "cursor-pointer border-b-2 pb-2 text-center transition-colors duration-100",
                subTab === id
                  ? "border-studio-primary text-studio-on-surface"
                  : "border-transparent text-studio-on-surface-variant hover:text-studio-on-surface",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Venue Footprint Selector */}
        <section className="flex items-center justify-between gap-2 rounded-lg border border-studio-outline-variant bg-studio-surface-container px-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-studio-on-surface">
              {VENUE_INFO.name}
            </p>
            <p className="font-mono text-[10px] tabular-nums text-studio-on-surface-variant">
              {VENUE_INFO.dimensionsLabel} · {VENUE_INFO.capacityLabel}
            </p>
          </div>
          <ChevronDown
            className="h-4 w-4 shrink-0 text-studio-on-surface-variant"
            aria-hidden="true"
          />
        </section>

        {inspectorTab === "scene" ? (
          <div
            role="tabpanel"
            id="panel-scene"
            aria-labelledby="tab-scene"
            className="flex flex-col gap-3"
          >
            {/* Selected Element Inspector */}
            <section className="flex flex-col gap-2.5 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-3">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="selected-asset-name"
                  className="truncate text-xs font-semibold text-studio-on-surface"
                >
                  {selectedAsset.name}
                </h2>
                <span className="rounded-sm bg-studio-surface-high px-1.5 py-0.5 font-mono text-[10px] text-studio-primary">
                  {selectedAsset.badge}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded-md border border-studio-outline-variant bg-studio-surface-container py-1.5">
                  <div className="text-[9px] uppercase text-studio-on-surface-variant">
                    W
                  </div>
                  <div className="font-mono text-[11px] tabular-nums text-studio-on-surface">
                    {selectedAsset.widthM.toFixed(2)}m
                  </div>
                </div>
                <div className="rounded-md border border-studio-outline-variant bg-studio-surface-container py-1.5">
                  <div className="text-[9px] uppercase text-studio-on-surface-variant">
                    D
                  </div>
                  <div className="font-mono text-[11px] tabular-nums text-studio-on-surface">
                    {selectedAsset.depthM.toFixed(2)}m
                  </div>
                </div>
                <div className="rounded-md border border-studio-outline-variant bg-studio-surface-container py-1.5">
                  <div className="text-[9px] uppercase text-studio-on-surface-variant">
                    H
                  </div>
                  <div className="font-mono text-[11px] tabular-nums text-studio-on-surface">
                    {selectedAsset.heightM.toFixed(2)}m
                  </div>
                </div>
              </div>

              {/* Swatches */}
              <div className="flex flex-col gap-1.5 pt-0.5">
                <span className="text-[11px] font-medium text-studio-on-surface-variant">
                  Floral &amp; Drape Finish
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {PALETTE_SWATCHES.map((swatch) => {
                    const active = activePaletteId === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setPalette(swatch.id)}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-md border px-2 py-1.5 text-left text-[11px] transition-colors duration-100",
                          active
                            ? "border-studio-primary bg-studio-surface-high text-studio-on-surface"
                            : "border-studio-outline-variant bg-studio-surface-container text-studio-on-surface-variant hover:text-studio-on-surface",
                        )}
                      >
                        <span
                          className={cn(
                            "h-2.5 w-2.5 shrink-0 rounded-full",
                            swatch.swatchClass,
                          )}
                          aria-hidden="true"
                        />
                        <span className="truncate">{swatch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Venue Lighting */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-medium text-studio-on-surface-variant">
                Lighting Preset
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1">
                {lightingKeys.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setLighting(preset)}
                    className={cn(
                      "cursor-pointer rounded-md py-1 text-[10px] font-semibold transition-colors duration-100",
                      activeLighting === preset
                        ? "bg-studio-surface-high text-studio-primary"
                        : "text-studio-on-surface-variant hover:text-studio-on-surface",
                    )}
                  >
                    {LIGHTING_META[preset].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Studio & Client Permission Toggles */}
            <div className="flex flex-col gap-2.5 rounded-lg border border-studio-outline-variant bg-studio-surface-container p-3">
              <StudioToggleRow
                label="Snap to Venue Grid"
                checked={snapToGrid}
                onToggle={toggleSnapToGrid}
              />
              <StudioToggleRow
                label="Allow Client Color Swap"
                checked={allowClientColorSwap}
                onToggle={toggleClientColorSwap}
              />
              <StudioToggleRow
                label="Auto-Sync Quotation"
                checked={autoSyncQuotation}
                onToggle={toggleAutoSyncQuotation}
              />
            </div>

            {/* Compact Photo-to-3D Dropzone */}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-studio-outline bg-studio-surface-lowest px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-studio-on-surface">
                  Convert Decor Photo to 3D
                </p>
                <p className="text-[10px] text-studio-on-surface-variant">
                  .png .jpg .webp · Max 20MB
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRail("photo3d")}
                className="shrink-0 cursor-pointer rounded-md border border-studio-outline-variant bg-studio-surface-high px-2 py-1 text-[10px] font-semibold text-studio-on-surface hover:border-studio-primary"
              >
                Browse
              </button>
            </div>
          </div>
        ) : (
          <div
            role="tabpanel"
            id="panel-photo3d"
            aria-labelledby="tab-photo3d"
            className="flex flex-col gap-3"
          >
            <section className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-studio-outline bg-studio-surface-lowest p-5 text-center">
              <ImagePlus
                className="h-6 w-6 text-studio-primary"
                aria-hidden="true"
              />
              <h2 className="text-xs font-semibold text-studio-on-surface">
                Convert Decor Photo to 3D
              </h2>
              <p className="text-[11px] text-studio-on-surface-variant">
                Drop a photo of your past mandap, floral arch, or stage to add
                it to your 3D library.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={() => setActiveRail("photo3d")}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-1 cursor-pointer rounded-md border border-studio-outline-variant bg-studio-surface-high px-3 py-1.5 text-[11px] font-semibold text-studio-primary hover:border-studio-primary"
              >
                Browse Image
              </button>
            </section>
          </div>
        )}
      </div>

      {/* Footer Quote & Share CTA */}
      <footer className="flex flex-col gap-2 border-t border-studio-outline-variant pt-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-studio-on-surface-variant">Estimated Quote</span>
          <span
            id="estimated-quote-value"
            className="font-mono text-sm font-semibold tabular-nums text-studio-on-surface"
          >
            ${activeVariant.quoteUsd.toLocaleString("en-US")}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShareModalOpen(true)}
          className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-studio-primary px-4 text-xs font-semibold text-studio-on-primary transition-colors duration-100 hover:bg-studio-primary-container"
        >
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Share with Client</span>
        </button>
      </footer>
    </aside>
  );
}
