import type { LngLat } from "@/components/ui/map";

export interface Crossing {
  id: string;
  from: string;
  to: string;
  /** Length of the crossing. */
  minutes: number;
  /** Minutes between departures, and when the first leaves after midnight. */
  every: number;
  first: number;
  color: string;
  line: LngLat[];
}

// Real ferry lines from OpenStreetMap, with a made-up timetable.
export const crossings: Crossing[] = [
  {
    id: "tsa-swb",
    from: "Tsawwassen",
    to: "Swartz Bay",
    minutes: 95,
    every: 60,
    first: 0,
    color: "#c2187f",
    line: [
      [-123.1373, 49.0031],
      [-123.2839, 48.8945],
      [-123.3136, 48.8591],
      [-123.3428, 48.8609],
      [-123.3515, 48.8565],
      [-123.355, 48.8435],
      [-123.3439, 48.8279],
      [-123.3426, 48.8106],
      [-123.3555, 48.7707],
      [-123.3942, 48.7374],
      [-123.4417, 48.7086],
      [-123.4391, 48.7039],
      [-123.4102, 48.6946],
    ],
  },
  {
    id: "tsa-duk",
    from: "Tsawwassen",
    to: "Duke Point",
    minutes: 120,
    every: 150,
    first: 40,
    color: "#6a5fc1",
    line: [
      [-123.1373, 49.0031],
      [-123.2015, 49.0001],
      [-123.217, 49.0037],
      [-123.5065, 49.1413],
      [-123.6237, 49.1811],
      [-123.7624, 49.2178],
      [-123.8141, 49.2183],
      [-123.8579, 49.2123],
      [-123.8748, 49.2067],
      [-123.8878, 49.1939],
      [-123.891, 49.1625],
    ],
  },
  {
    id: "hsb-lng",
    from: "Horseshoe Bay",
    to: "Langdale",
    minutes: 40,
    every: 80,
    first: 10,
    color: "#3f8f74",
    line: [
      [-123.2713, 49.3802],
      [-123.2711, 49.386],
      [-123.2961, 49.4159],
      [-123.3073, 49.4219],
      [-123.4433, 49.4266],
      [-123.4545, 49.4285],
      [-123.4651, 49.4366],
      [-123.472, 49.4336],
    ],
  },
  {
    id: "hsb-nan",
    from: "Horseshoe Bay",
    to: "Nanaimo",
    minutes: 100,
    every: 120,
    first: 25,
    color: "#2f8fbd",
    line: [
      [-123.2713, 49.3802],
      [-123.2808, 49.384],
      [-123.298, 49.3781],
      [-123.3309, 49.3338],
      [-123.355, 49.3212],
      [-123.8856, 49.2244],
      [-123.9485, 49.2035],
      [-123.9549, 49.1958],
    ],
  },
];
