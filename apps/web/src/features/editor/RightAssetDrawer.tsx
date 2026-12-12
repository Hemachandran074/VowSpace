"use client";

import { useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Search,
  Upload,
} from "lucide-react";
import { useStudioStore } from "@/stores/studio-store";
import { ASSETS_PER_PAGE } from "@/features/editor/data";
import { AssetThumbnail } from "@/features/editor/AssetThumbnail";
import type {
  AssetBadgeTone,
  AssetCategoryFilter,
  PhotoLibraryFilter,
} from "@/features/editor/types";
import { cn } from "@/lib/utils";

const CATEGORY_TABS: readonly { id: AssetCategoryFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "mandaps", label: "Mandaps" },
  { id: "florals", label: "Florals" },
  { id: "seating", label: "Seating" },
];

const BADGE_TEXT_CLASS: Record<AssetBadgeTone, string> = {
  primary: "text-studio-primary",
  secondary: "text-studio-secondary",
  tertiary: "text-studio-tertiary",
};

function Photo3DAssetsDrawer() {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const filter = useStudioStore((s) => s.photoLibraryFilter);
  const setFilter = useStudioStore((s) => s.setPhotoLibraryFilter);
  const selectedId = useStudioStore((s) => s.photoSelectedAssetId);
  const selectAsset = useStudioStore((s) => s.selectPhotoAsset);
  const catalogAssets = useStudioStore((s) => s.catalogAssets);
  const uploadGlbAsset = useStudioStore((s) => s.uploadGlbAsset);

  const items = catalogAssets.slice(0, 9).filter((asset) => {
    if (filter === "photos") return asset.sourceKind === "custom";
    if (filter === "catalog") return asset.sourceKind === "catalog";
    return true;
  });

  const filters: readonly { id: PhotoLibraryFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "photos", label: "My Photos" },
    { id: "catalog", label: "Catalog" },
  ];

  return (
    <aside
      aria-label="My generated 3D assets"
      className="flex h-full w-full flex-col justify-between rounded-xl border border-studio-outline-variant bg-studio-surface-low"
    >
      <div>
        <div className="flex items-center justify-between border-b border-studio-outline-variant px-3 py-2.5">
          <span className="text-xs font-semibold text-studio-on-surface">
            Generated Assets
          </span>
          <span className="font-mono text-[10px] tabular-nums text-studio-primary">
            VowMesh 2.5
          </span>
        </div>

        <div className="flex flex-col gap-3 p-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 flex-1 items-center gap-2 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-2.5">
              <Search
                className="h-3.5 w-3.5 shrink-0 text-studio-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search my 3D assets"
                placeholder="Search my assets"
                className="w-full border-0 bg-transparent p-0 text-xs text-studio-on-surface placeholder:text-studio-on-surface-variant focus:outline-none"
              />
            </div>
            <input
              ref={fileRef}
              type="file"
              accept=".glb"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadGlbAsset(f);
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-studio-primary px-3 text-[11px] font-semibold text-studio-on-primary transition-colors duration-100 hover:bg-studio-primary-container"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload</span>
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1">
            {filters.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "flex-1 cursor-pointer rounded-md py-1 text-center text-[10px] font-semibold transition-colors duration-100",
                  filter === tab.id
                    ? "bg-studio-surface-high text-studio-on-surface"
                    : "text-studio-on-surface-variant hover:text-studio-on-surface",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {items.map((asset) => {
              const isSelected = selectedId === asset.id;
              const sourceBadge =
                asset.sourceKind === "custom" ? "CUSTOM" : "CATALOG";
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => selectAsset(asset.id)}
                  className={cn(
                    "group flex cursor-pointer flex-col overflow-hidden rounded-lg border bg-studio-surface-container text-left transition-colors duration-100",
                    isSelected
                      ? "border-studio-primary"
                      : "border-studio-outline-variant hover:border-studio-outline",
                  )}
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-studio-surface-lowest">
                    <AssetThumbnail shape={asset.shape} />
                    <span
                      className={cn(
                        "absolute top-1 left-1 rounded-sm bg-studio-surface-lowest px-1 py-0.5 text-[8px] font-semibold tracking-wider",
                        BADGE_TEXT_CLASS[asset.badgeTone],
                      )}
                    >
                      {sourceBadge}
                    </span>
                  </div>
                  <div className="px-1.5 py-1">
                    <div className="truncate text-[10px] font-medium text-studio-on-surface">
                      {asset.name}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <footer className="flex items-center justify-between border-t border-studio-outline-variant px-3 py-2 font-mono text-[10px] tabular-nums text-studio-on-surface-variant">
        <span>{items.length} Generated</span>
        <span>1 / 1</span>
      </footer>
    </aside>
  );
}

export function RightAssetDrawer() {
  const glbInputRef = useRef<HTMLInputElement | null>(null);
  const activeRail = useStudioStore((s) => s.activeRail);
  const setActiveRail = useStudioStore((s) => s.setActiveRail);
  const catalogAssets = useStudioStore((s) => s.catalogAssets);
  const uploadGlbAsset = useStudioStore((s) => s.uploadGlbAsset);
  const selectedAssetId = useStudioStore((s) => s.selectedAssetId);
  const selectAsset = useStudioStore((s) => s.selectAsset);
  const assetSearch = useStudioStore((s) => s.assetSearch);
  const setAssetSearch = useStudioStore((s) => s.setAssetSearch);
  const assetCategory = useStudioStore((s) => s.assetCategory);
  const setAssetCategory = useStudioStore((s) => s.setAssetCategory);
  const assetPage = useStudioStore((s) => s.assetPage);
  const setAssetPage = useStudioStore((s) => s.setAssetPage);

  if (activeRail === "photo3d") {
    return <Photo3DAssetsDrawer />;
  }

  const normalizedQuery = assetSearch.trim().toLowerCase();
  const filtered = catalogAssets.filter((asset) => {
    const matchesCategory =
      assetCategory === "all" || asset.category === assetCategory;
    const matchesQuery =
      !normalizedQuery ||
      asset.name.toLowerCase().includes(normalizedQuery) ||
      asset.badge.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ASSETS_PER_PAGE));
  const safePage = Math.min(assetPage, totalPages);
  const startIndex = (safePage - 1) * ASSETS_PER_PAGE;
  const pageItems = filtered.slice(startIndex, startIndex + ASSETS_PER_PAGE);

  return (
    <aside
      aria-label="Reusable 3D decoration asset library"
      className="flex h-full w-full flex-col justify-between rounded-xl border border-studio-outline-variant bg-studio-surface-low"
    >
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Top Library Header */}
        <div className="flex items-center justify-between border-b border-studio-outline-variant px-3 py-2.5">
          <span className="text-xs font-semibold text-studio-on-surface">
            3D Asset Library
          </span>
          <span className="font-mono text-[10px] tabular-nums text-studio-on-surface-variant">
            {catalogAssets.length} Certified
          </span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 p-3">
          {/* Search & Upload / Photo 3D Actions */}
          <div className="flex items-center gap-1.5">
            <div className="flex h-8 flex-1 items-center gap-2 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest px-2.5">
              <Search
                className="h-3.5 w-3.5 shrink-0 text-studio-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="search"
                value={assetSearch}
                onChange={(e) => setAssetSearch(e.target.value)}
                aria-label="Search 3D assets"
                placeholder="Search 3D assets"
                className="w-full border-0 bg-transparent p-0 text-xs text-studio-on-surface placeholder:text-studio-on-surface-variant focus:outline-none"
              />
            </div>

            <input
              ref={glbInputRef}
              type="file"
              accept=".glb"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadGlbAsset(f);
              }}
            />

            <button
              type="button"
              title="Upload .glb 3D asset"
              aria-label="Upload .glb asset"
              onClick={() => glbInputRef.current?.click()}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-studio-outline-variant bg-studio-surface-container text-studio-on-surface transition-colors duration-100 hover:border-studio-primary"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setActiveRail("photo3d")}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-studio-primary px-2.5 text-[11px] font-semibold text-studio-on-primary transition-colors duration-100 hover:bg-studio-primary-container"
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Photo 3D</span>
            </button>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1 rounded-lg border border-studio-outline-variant bg-studio-surface-lowest p-1">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAssetCategory(tab.id)}
                className={cn(
                  "flex-1 cursor-pointer rounded-md py-1 text-center text-[10px] font-semibold transition-colors duration-100",
                  assetCategory === tab.id
                    ? "bg-studio-surface-high text-studio-on-surface"
                    : "text-studio-on-surface-variant hover:text-studio-on-surface",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 3-Column Asset Grid */}
          {pageItems.length === 0 ? (
            <div className="rounded-lg border border-studio-outline-variant bg-studio-surface-container p-6 text-center text-xs text-studio-on-surface-variant">
              No matching 3D assets.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {pageItems.map((asset) => {
                const isSelected = selectedAssetId === asset.id;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => selectAsset(asset.id)}
                    className={cn(
                      "flex cursor-pointer flex-col overflow-hidden rounded-lg border bg-studio-surface-container text-left transition-colors duration-100",
                      isSelected
                        ? "border-studio-primary"
                        : "border-studio-outline-variant hover:border-studio-outline",
                    )}
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-studio-surface-lowest">
                      <AssetThumbnail shape={asset.shape} />
                      <span
                        className={cn(
                          "absolute top-1 left-1 rounded-sm border border-studio-outline-variant bg-studio-surface-lowest px-1 py-0.5 text-[8px] font-semibold tracking-wider",
                          BADGE_TEXT_CLASS[asset.badgeTone],
                        )}
                      >
                        {asset.badge}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5 px-1.5 py-1.5">
                      <span className="truncate text-[10px] font-medium text-studio-on-surface">
                        {asset.name}
                      </span>
                      <span className="font-mono text-[9px] tabular-nums text-studio-on-surface-variant">
                        {asset.sizeLabel} · ${asset.priceUsd.toLocaleString("en-US")}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Pagination Footer */}
      <footer className="flex items-center justify-between border-t border-studio-outline-variant px-3 py-2">
        <span className="font-mono text-[10px] tabular-nums text-studio-on-surface-variant">
          {pageItems.length} of {filtered.length} Assets
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous asset page"
            disabled={safePage <= 1}
            onClick={() => setAssetPage(Math.max(1, safePage - 1))}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-studio-outline-variant bg-studio-surface-container text-studio-on-surface-variant hover:text-studio-on-surface disabled:cursor-not-allowed disabled:opacity-40 lg:h-6 lg:w-6"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="font-mono text-[10px] tabular-nums text-studio-on-surface">
            {safePage}/{totalPages}
          </span>
          <button
            type="button"
            aria-label="Next asset page"
            disabled={safePage >= totalPages}
            onClick={() => setAssetPage(Math.min(totalPages, safePage + 1))}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-studio-outline-variant bg-studio-surface-container text-studio-on-surface-variant hover:text-studio-on-surface disabled:cursor-not-allowed disabled:opacity-40 lg:h-6 lg:w-6"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </aside>
  );
}
