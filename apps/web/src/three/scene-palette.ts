import type { FloralPaletteId, LightingPresetId } from "@/features/editor/types";

export interface SceneMaterialColors {
  floral: string;
  drape: string;
  accent: string;
  wood: string;
  brass: string;
}

export const PALETTE_3D_COLORS: Record<FloralPaletteId, SceneMaterialColors> = {
  marigold: {
    floral: "#EAB34D",
    drape: "#C87828",
    accent: "#EDE6D8",
    wood: "#4C3221",
    brass: "#C99B3B",
  },
  blush: {
    floral: "#E8A293",
    drape: "#C46B5C",
    accent: "#F3E7E4",
    wood: "#4D3428",
    brass: "#CCA07A",
  },
  ivory: {
    floral: "#DCDCE0",
    drape: "#BEB6A8",
    accent: "#F5F5F7",
    wood: "#413328",
    brass: "#B5A482",
  },
  sky: {
    floral: "#9ABAEF",
    drape: "#6889BE",
    accent: "#E5ECF8",
    wood: "#3D3430",
    brass: "#A6A39B",
  },
};

export interface SceneLightingConfig {
  background: string;
  ambientIntensity: number;
  ambientColor: string;
  keyIntensity: number;
  keyColor: string;
  keyPosition: [number, number, number];
  fillIntensity: number;
  pointIntensity: number;
  pointColor: string;
}

export const LIGHTING_3D_CONFIG: Record<LightingPresetId, SceneLightingConfig> = {
  daylight: {
    background: "#1B1E24",
    ambientIntensity: 0.9,
    ambientColor: "#F4F7FC",
    keyIntensity: 1.9,
    keyColor: "#FFFDF7",
    keyPosition: [9, 14, 8],
    fillIntensity: 0.7,
    pointIntensity: 0.8,
    pointColor: "#FFE8B8",
  },
  sunset: {
    background: "#191517",
    ambientIntensity: 0.65,
    ambientColor: "#FFD7C2",
    keyIntensity: 1.6,
    keyColor: "#FFA06B",
    keyPosition: [-12, 6, 9],
    fillIntensity: 0.5,
    pointIntensity: 1.5,
    pointColor: "#FFB47A",
  },
  evening: {
    background: "#131418",
    ambientIntensity: 0.45,
    ambientColor: "#B7C2D9",
    keyIntensity: 1.15,
    keyColor: "#FFE1A8",
    keyPosition: [6, 11, 7],
    fillIntensity: 0.4,
    pointIntensity: 2.2,
    pointColor: "#F7C257",
  },
};
