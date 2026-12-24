import type { Arc, LngLat } from "@/components/ui/map";

export const airports: Record<string, { city: string; at: LngLat }> = {
  YXX: { city: "Abbotsford", at: [-122.36, 49.03] },
  YYC: { city: "Calgary", at: [-114.01, 51.13] },
  YEG: { city: "Edmonton", at: [-113.58, 53.31] },
  YXE: { city: "Saskatoon", at: [-106.7, 52.17] },
  YWG: { city: "Winnipeg", at: [-97.24, 49.91] },
  YYZ: { city: "Toronto", at: [-79.63, 43.68] },
  YUL: { city: "Montréal", at: [-73.74, 45.47] },
  YHZ: { city: "Halifax", at: [-63.51, 44.88] },
};

export interface Flight extends Arc {
  codes: [from: string, to: string];
  /** Flights a week, there and back. */
  weekly: number;
}

// Real airports, made-up numbers.
export const flights: Flight[] = (
  [
    ["YXX", "YYC", 38],
    ["YXX", "YEG", 24],
    ["YXX", "YYZ", 14],
    ["YYC", "YXE", 20],
    ["YYC", "YWG", 26],
    ["YYC", "YYZ", 42],
    ["YEG", "YYZ", 30],
    ["YWG", "YYZ", 28],
    ["YYZ", "YUL", 45],
    ["YYZ", "YHZ", 32],
    ["YUL", "YHZ", 18],
    ["YEG", "YUL", 8],
  ] as const
).map(([from, to, weekly]) => ({
  id: `${from}-${to}`,
  codes: [from, to],
  weekly,
  from: airports[from].at,
  to: airports[to].at,
}));
