import type { MapGeoJSONFeature, MapLayerMouseEvent } from "maplibre-gl";
import { useEffect, useId, useRef } from "react";

import type { LngLat } from "./engine";
import { LayerStack, type StackSpec } from "./layer-stack";
import { useMapView } from "./map-view";
import { useLatest } from "./use-latest";

/** Keeps a source and its layers on the map in step with `spec`. */
export function useLayers(id: string, spec: StackSpec, raised = false) {
  const { map, ready } = useMapView();
  const stack = useRef<LayerStack>(null);

  useEffect(() => {
    if (!ready) return;
    const current = new LayerStack(map, id);
    stack.current = current;
    return () => {
      stack.current = null;
      current.destroy();
    };
  }, [map, ready, id]);

  // Every render: `apply` works out whether there is anything to do.
  useEffect(() => stack.current?.apply(spec));

  useEffect(() => {
    if (!ready || !raised) return;
    let known = "";
    // Raising reorders layers, which fires this event again. Reacting only to
    // added or removed layers keeps two raised stacks from fighting.
    const raise = () => {
      const layers = map.getLayersOrder().sort().join();
      if (layers === known) return;
      known = layers;
      stack.current?.raise();
    };
    raise();
    map.on("styledata", raise);
    return () => void map.off("styledata", raise);
  }, [map, ready, raised]);
}

export function useLayerId(kind: string, id?: string) {
  const generated = useId();
  return `${kind}-${id ?? generated}`;
}

export interface LayerPointer {
  feature: MapGeoJSONFeature;
  at: LngLat;
  event: MapLayerMouseEvent;
}

interface PointerHandlers {
  onSelect?: (pointer: LayerPointer) => void;
  onHover?: (pointer: LayerPointer | null) => void;
}

/**
 * Clicks and hover for one layer. The feature under the cursor gets the
 * feature state `hover`, which `whenHovered` paints with.
 */
export function useLayerPointer(
  source: string,
  layer: string,
  enabled: boolean,
  handlers: PointerHandlers,
) {
  const { map, ready } = useMapView();
  const latest = useLatest(handlers);

  useEffect(() => {
    if (!ready || !enabled) return;
    let over: { id: MapGeoJSONFeature["id"] } | null = null;

    const mark = (hover: boolean) => {
      if (over?.id === undefined || !map.getSource(source)) return;
      map.setFeatureState({ source, id: over.id }, { hover });
    };
    const read = (event: MapLayerMouseEvent): LayerPointer | null => {
      const feature = event.features?.[0];
      const { lng, lat } = event.lngLat;
      return feature ? { feature, at: [lng, lat], event } : null;
    };
    const move = (event: MapLayerMouseEvent) => {
      const pointer = read(event);
      if (!pointer || (over && over.id === pointer.feature.id)) return;
      mark(false);
      over = { id: pointer.feature.id };
      mark(true);
      map.getCanvas().style.cursor = "pointer";
      latest.current.onHover?.(pointer);
    };
    const reset = () => {
      if (!over) return false;
      mark(false);
      over = null;
      map.getCanvas().style.cursor = "";
      return true;
    };
    const leave = () => void (reset() && latest.current.onHover?.(null));
    const click = (event: MapLayerMouseEvent) => {
      const pointer = read(event);
      if (pointer) latest.current.onSelect?.(pointer);
    };

    map.on("mousemove", layer, move);
    map.on("mouseleave", layer, leave);
    map.on("click", layer, click);
    return () => {
      map.off("mousemove", layer, move);
      map.off("mouseleave", layer, leave);
      map.off("click", layer, click);
      reset();
    };
  }, [map, ready, enabled, source, layer, latest]);
}

/** Paint that switches to `hovered` for the feature under the cursor. */
export function whenHovered<T extends object>(paint: T, hovered?: T): T {
  const result = { ...paint } as Record<string, unknown>;
  for (const [key, value] of Object.entries(hovered ?? {})) {
    const isHovered = ["boolean", ["feature-state", "hover"], false];
    result[key] =
      key in result ? ["case", isHovered, value, result[key]] : value;
  }
  return result as T;
}
