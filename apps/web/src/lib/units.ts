const METERS_PER_FOOT = 0.3048;
const INCHES_PER_FOOT = 12;

export interface FeetInches {
  feet: number;
  inches: number;
}

export function feetInchesToMeters(feet: number, inches = 0): number {
  const totalFeet = feet + inches / INCHES_PER_FOOT;
  return Number((totalFeet * METERS_PER_FOOT).toFixed(4));
}

export function metersToFeetInches(meters: number): FeetInches {
  const totalInches = Math.round(meters / (METERS_PER_FOOT / INCHES_PER_FOOT));
  const feet = Math.floor(totalInches / INCHES_PER_FOOT);
  const inches = totalInches % INCHES_PER_FOOT;
  return { feet, inches };
}

export function formatLength(
  meters: number,
  unit: "metric" | "imperial" = "metric",
): string {
  if (unit === "imperial") {
    const { feet, inches } = metersToFeetInches(meters);
    return `${feet}' ${inches}"`;
  }
  return `${meters.toFixed(2)} m`;
}
