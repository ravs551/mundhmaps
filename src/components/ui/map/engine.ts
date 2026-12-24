import type * as MapLibre from "maplibre-gl";

export type Engine = typeof MapLibre;
export type LngLat = [longitude: number, latitude: number];

let pending: Promise<Engine> | undefined;

/** Loads MapLibre once, in the browser only. A failed load can be retried. */
export async function loadEngine(): Promise<Engine> {
  pending ??= import("maplibre-gl");
  try {
    const engine = await pending;
    if (!engine.getWorkerUrl()) {
      const version = engine.getVersion();
      engine.setWorkerUrl(
        `https://unpkg.com/maplibre-gl@${version}/dist/maplibre-gl-worker.mjs`,
      );
    }
    return engine;
  } catch (error) {
    pending = undefined;
    throw error;
  }
}
