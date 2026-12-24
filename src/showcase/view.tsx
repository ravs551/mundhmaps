"use client";

import dynamic from "next/dynamic";

import type { ShowcasePage } from ".";

// Spelled out, so each page is its own download.
const views: Record<ShowcasePage["slug"], React.ComponentType> = {
  "crew-day": dynamic(() => import("./crew-day/page")),
  "ferry-crossings": dynamic(() => import("./ferry-crossings/page")),
  "flight-desk": dynamic(() => import("./flight-desk/page")),
  "quake-watch": dynamic(() => import("./quake-watch/page")),
  "service-area": dynamic(() => import("./service-area/page")),
  "shop-finder": dynamic(() => import("./shop-finder/page")),
  "team-clock": dynamic(() => import("./team-clock/page")),
  "trail-guide": dynamic(() => import("./trail-guide/page")),
  "whale-sightings": dynamic(() => import("./whale-sightings/page")),
  "world-income": dynamic(() => import("./world-income/page")),
};

export function ShowcaseView({ slug }: { slug: ShowcasePage["slug"] }) {
  const View = views[slug];
  return <View />;
}
