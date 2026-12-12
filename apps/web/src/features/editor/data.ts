import type {
  DesignVariant,
  LightingPresetId,
  PaletteSwatch,
  StudioAsset,
} from "./types";

export const VENUE_INFO = {
  name: "Udaipur Courtyard Hall",
  dimensionsLabel: "18.0m × 14.0m",
  capacityLabel: "240 Guests",
  placedCount: 14,
  projectTitle: "Meera & Aarav",
} as const;

export const PALETTE_SWATCHES: readonly PaletteSwatch[] = [
  { id: "marigold", label: "Marigold", swatchClass: "bg-studio-primary" },
  { id: "blush", label: "Blush Rose", swatchClass: "bg-studio-secondary" },
  { id: "ivory", label: "Ivory Silk", swatchClass: "bg-studio-on-surface" },
  { id: "sky", label: "Sky Linen", swatchClass: "bg-studio-tertiary" },
];

export const LIGHTING_META: Record<
  LightingPresetId,
  { label: string; readout: string }
> = {
  daylight: { label: "Daylight", readout: "Daylight 5600K" },
  sunset: { label: "Sunset", readout: "Sunset 3800K" },
  evening: { label: "Evening", readout: "Evening 2700K" },
};

export const INITIAL_VARIANTS: readonly DesignVariant[] = [
  {
    id: "A",
    optionLabel: "Option A",
    shortLabel: "A · Marigold",
    quoteUsd: 14850,
    shortQuote: "$14.8k",
    paletteId: "marigold",
    lighting: "evening",
  },
  {
    id: "B",
    optionLabel: "Option B",
    shortLabel: "B · Blush Rose",
    quoteUsd: 16200,
    shortQuote: "$16.2k",
    paletteId: "blush",
    lighting: "sunset",
  },
  {
    id: "C",
    optionLabel: "Option C",
    shortLabel: "C · Ivory Silk",
    quoteUsd: 13900,
    shortQuote: "$13.9k",
    paletteId: "ivory",
    lighting: "daylight",
  },
];

const FEATURED_ASSETS: readonly StudioAsset[] = [
  {
    id: "lotus-mandap",
    name: "Lotus Mandap",
    fullTitle: "Carved Lotus Mandap",
    badge: "MANDAP",
    badgeTone: "primary",
    category: "mandaps",
    sizeLabel: "4.2m",
    priceUsd: 3400,
    widthM: 4.2,
    depthM: 4.2,
    heightM: 3.8,
    shape: "mandap",
    trisLabel: "42k",
    ageLabel: "Just now",
    sourceKind: "custom",
  },
  {
    id: "marigold-arch",
    name: "Marigold Arch",
    fullTitle: "Marigold Entrance Arch",
    badge: "FLORAL",
    badgeTone: "secondary",
    category: "florals",
    sizeLabel: "3.0m",
    priceUsd: 1150,
    widthM: 3.0,
    depthM: 0.8,
    heightM: 3.1,
    shape: "arch",
    trisLabel: "28k",
    ageLabel: "2h ago",
    sourceKind: "custom",
  },
  {
    id: "tier-chandelier",
    name: "Tier Chandelier",
    fullTitle: "Crystal Tier Chandelier",
    badge: "LIGHTING",
    badgeTone: "primary",
    category: "mandaps",
    sizeLabel: "1.8m",
    priceUsd: 890,
    widthM: 1.8,
    depthM: 1.8,
    heightM: 2.1,
    shape: "chandelier",
    trisLabel: "34k",
    ageLabel: "1d ago",
    sourceKind: "catalog",
  },
  {
    id: "banquet-round",
    name: "Banquet Round",
    fullTitle: "Banquet Round Cluster",
    badge: "SEATING",
    badgeTone: "tertiary",
    category: "seating",
    sizeLabel: "2.4m",
    priceUsd: 420,
    widthM: 2.4,
    depthM: 2.4,
    heightM: 0.76,
    shape: "table",
    trisLabel: "19k",
    ageLabel: "3d ago",
    sourceKind: "catalog",
  },
  {
    id: "fluted-backdrop",
    name: "Fluted Backdrop",
    fullTitle: "Fluted Brass Backdrop",
    badge: "STAGE",
    badgeTone: "primary",
    category: "mandaps",
    sizeLabel: "6.0m",
    priceUsd: 2200,
    widthM: 6.0,
    depthM: 1.2,
    heightM: 3.4,
    shape: "backdrop",
    trisLabel: "31k",
    ageLabel: "5d ago",
    sourceKind: "custom",
  },
  {
    id: "orchid-pillar",
    name: "Orchid Pillar",
    fullTitle: "Orchid Aisle Pillar",
    badge: "FLORAL",
    badgeTone: "secondary",
    category: "florals",
    sizeLabel: "0.6m",
    priceUsd: 340,
    widthM: 0.6,
    depthM: 0.6,
    heightM: 2.6,
    shape: "pillar",
    trisLabel: "16k",
    ageLabel: "6d ago",
    sourceKind: "catalog",
  },
];

const EXTRA_ASSETS: readonly StudioAsset[] = Array.from(
  { length: 42 },
  (_, index) => {
    const base = FEATURED_ASSETS[index % FEATURED_ASSETS.length];
    const seriesNumber = Math.floor(index / FEATURED_ASSETS.length) + 2;
    const suffixes = [
      "Heritage",
      "Royal",
      "Udaipur",
      "Jaipur",
      "Mughal",
      "Rajasthani",
      "Silk",
    ];
    const suffix = suffixes[(seriesNumber - 2) % suffixes.length];
    return {
      ...base,
      id: `${base.id}-${seriesNumber}`,
      name: `${suffix} ${base.name}`,
      fullTitle: `${suffix} ${base.fullTitle}`,
      priceUsd: base.priceUsd + seriesNumber * 75,
      sourceKind: "catalog" as const,
    };
  },
);

export const CATALOG_ASSETS: readonly StudioAsset[] = [
  ...FEATURED_ASSETS,
  ...EXTRA_ASSETS,
];

export const ASSETS_PER_PAGE = 12;
