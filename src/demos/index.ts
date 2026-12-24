"use client";

import dynamic from "next/dynamic";

/** The live maps in the docs. Each downloads when it is first shown. */
export const demos = {
  arcs: dynamic(() => import("./arcs")),
  basemaps: dynamic(() => import("./basemaps")),
  camera: dynamic(() => import("./camera")),
  cards: dynamic(() => import("./cards")),
  clusters: dynamic(() => import("./clusters")),
  "custom-layer": dynamic(() => import("./custom-layer")),
  dots: dynamic(() => import("./dots")),
  globe: dynamic(() => import("./globe")),
  legend: dynamic(() => import("./legend")),
  map: dynamic(() => import("./map")),
  path: dynamic(() => import("./path")),
  "path-progress": dynamic(() => import("./path-progress")),
  "pin-drag": dynamic(() => import("./pin-drag")),
  pins: dynamic(() => import("./pins")),
  shapes: dynamic(() => import("./shapes")),
  tools: dynamic(() => import("./tools")),
};

export type DemoName = keyof typeof demos;
