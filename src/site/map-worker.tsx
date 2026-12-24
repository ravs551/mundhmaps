"use client";

import { setMapWorker } from "@/components/ui/map/engine";

// While the module loads, so it is set before any map starts.
setMapWorker("/maplibre-gl-worker.mjs");

/** Has the site's maps load their worker from the site itself. */
export function MapWorker() {
  return null;
}
