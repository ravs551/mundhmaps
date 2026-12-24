import type { LngLat } from "@/components/ui/map";

export interface Shop {
  name: string;
  area: string;
  offers: string;
  /** Opening and closing hour. */
  hours: [open: number, close: number];
  at: LngLat;
}

// Made-up bakeries in real Vancouver neighbourhoods.
export const shops: Shop[] = [
  {
    name: "Proof & Crumb",
    area: "Kitsilano",
    offers: "Sourdough, rye",
    hours: [7, 16],
    at: [-123.1555, 49.2684],
  },
  {
    name: "Saltwater Buns",
    area: "West End",
    offers: "Cinnamon buns",
    hours: [8, 18],
    at: [-123.1335, 49.2868],
  },
  {
    name: "Third Rise",
    area: "Mount Pleasant",
    offers: "Bagels, coffee",
    hours: [6, 15],
    at: [-123.1006, 49.2628],
  },
  {
    name: "Maple Oven",
    area: "Commercial Drive",
    offers: "Pies, scones",
    hours: [8, 17],
    at: [-123.0697, 49.2706],
  },
  {
    name: "Paper Crane Cakes",
    area: "Main Street",
    offers: "Cakes to order",
    hours: [10, 19],
    at: [-123.1012, 49.2436],
  },
  {
    name: "Harbour Loaf",
    area: "Gastown",
    offers: "Baguettes, soup",
    hours: [7, 20],
    at: [-123.1075, 49.2831],
  },
  {
    name: "Little Naan House",
    area: "Fraser Street",
    offers: "Naan, sweets",
    hours: [11, 22],
    at: [-123.0905, 49.2262],
  },
  {
    name: "Dunbar Doughnuts",
    area: "Dunbar",
    offers: "Doughnuts",
    hours: [7, 14],
    at: [-123.1853, 49.2447],
  },
];
