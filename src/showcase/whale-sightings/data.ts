import type { LngLat } from "@/components/ui/map";

export const species = ["Orca", "Humpback", "Grey whale"] as const;
export type Species = (typeof species)[number];

const waters: { at: LngLat; spread: number; reports: number }[] = [
  { at: [-123.17, 48.53], spread: 0.05, reports: 260 },
  { at: [-123.05, 48.77], spread: 0.04, reports: 150 },
  { at: [-123.36, 49.1], spread: 0.09, reports: 190 },
  { at: [-123.62, 48.27], spread: 0.08, reports: 220 },
  { at: [-123.85, 49.33], spread: 0.07, reports: 120 },
  { at: [-124.6, 49.62], spread: 0.05, reports: 90 },
];

// Always the same "random" numbers, so the page looks the same every time.
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const around = (spread: number) => (random() + random() - 1) * spread;

/** Made-up sightings in real whale waters around southern Vancouver Island. */
export const sightings: GeoJSON.Feature<
  GeoJSON.Point,
  { species: Species; month: number }
>[] = waters.flatMap(({ at, spread, reports }) =>
  Array.from({ length: reports }, () => ({
    type: "Feature" as const,
    properties: {
      species: species[Math.floor(random() ** 1.4 * species.length)],
      // Most are seen in summer.
      month: Math.min(11, Math.floor((random() + random()) * 6.5)),
    },
    geometry: {
      type: "Point" as const,
      coordinates: [at[0] + around(spread * 1.4), at[1] + around(spread)],
    },
  })),
);
