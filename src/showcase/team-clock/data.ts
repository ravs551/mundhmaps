import type { LngLat } from "@/components/ui/map";

export interface Teammate {
  name: string;
  city: string;
  zone: string;
  at: LngLat;
}

// A made-up team.
export const team: Teammate[] = [
  {
    name: "Noor",
    city: "Vancouver",
    zone: "America/Vancouver",
    at: [-123.12, 49.28],
  },
  { name: "Tomás", city: "Bogotá", zone: "America/Bogota", at: [-74.07, 4.71] },
  { name: "Aoife", city: "Dublin", zone: "Europe/Dublin", at: [-6.26, 53.35] },
  { name: "Chidi", city: "Lagos", zone: "Africa/Lagos", at: [3.38, 6.52] },
  {
    name: "Simran",
    city: "Amritsar",
    zone: "Asia/Kolkata",
    at: [74.87, 31.63],
  },
  { name: "Haruto", city: "Osaka", zone: "Asia/Tokyo", at: [135.5, 34.69] },
  {
    name: "Matilda",
    city: "Hobart",
    zone: "Australia/Hobart",
    at: [147.33, -42.88],
  },
];
