"use client";

import type { LineLayerSpecification } from "maplibre-gl";
import { useMemo } from "react";

import type { LngLat } from "./engine";
import {
  useLayerId,
  useLayerPointer,
  useLayers,
  whenHovered,
  type LayerPointer,
} from "./use-layers";

type LinePaint = NonNullable<LineLayerSpecification["paint"]>;

export interface Arc {
  id: string | number;
  from: LngLat;
  to: LngLat;
}

export interface ArcsProps<A extends Arc = Arc> {
  /** Extra fields on an arc can be read in `line`, with `["get", "field"]`. */
  arcs: A[];
  id?: string;
  /** How far arcs lean from a straight line. Negative leans the other way. */
  bend?: number;
  /** MapLibre line paint. */
  line?: LinePaint;
  /** Line paint for the arc under the cursor. */
  hoverLine?: LinePaint;
  onSelect?: (arc: A, at: LngLat) => void;
  /** Called when the cursor enters an arc, and with `null` when it leaves. */
  onHover?: (arc: A | null, at?: LngLat) => void;
  below?: string;
}

const rounded = { "line-cap": "round", "line-join": "round" } as const;

/** Curved lines between pairs of places, for flights, shipments or traffic. */
export function Arcs<A extends Arc = Arc>({
  arcs,
  id: givenId,
  bend = 0.2,
  line,
  hoverLine,
  onSelect,
  onHover,
  below,
}: ArcsProps<A>) {
  const id = useLayerId("arcs", givenId);
  const data = useMemo(() => toFeatures(arcs, bend), [arcs, bend]);
  const width = line?.["line-width"];

  useLayers(id, {
    data,
    source: { promoteId: "id" },
    below,
    layers: [
      {
        // Invisible and wide, so thin arcs are easy to point at.
        id: `${id}-reach`,
        type: "line",
        layout: rounded,
        paint: {
          "line-opacity": 0,
          "line-width": Math.max(14, typeof width === "number" ? width + 6 : 0),
        },
      },
      {
        id: `${id}-line`,
        type: "line",
        layout: rounded,
        paint: whenHovered<LinePaint>(
          { "line-color": "#2f8fbd", "line-width": 2, ...line },
          hoverLine,
        ),
      },
    ],
  });

  const find = ({ feature }: LayerPointer) =>
    arcs.find((arc) => String(arc.id) === String(feature.id));

  useLayerPointer(
    id,
    `${id}-reach`,
    Boolean(onSelect || onHover || hoverLine),
    {
      onSelect: (pointer) => {
        const arc = find(pointer);
        if (arc) onSelect?.(arc, pointer.at);
      },
      onHover: (pointer) => {
        const arc = pointer && find(pointer);
        if (arc) onHover?.(arc, pointer.at);
        else onHover?.(null);
      },
    },
  );
  return null;
}

function toFeatures(arcs: Arc[], bend: number): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: arcs.map(({ from, to, ...properties }) => ({
      type: "Feature",
      properties,
      geometry: { type: "LineString", coordinates: curve(from, to, bend) },
    })),
  };
}

/** Steps along the straight line, pushed sideways most at the middle. */
function curve(from: LngLat, to: LngLat, bend: number): LngLat[] {
  // The short way round: Tokyo to Vancouver crosses the Pacific.
  const east = ((((to[0] - from[0] + 180) % 360) + 360) % 360) - 180;
  const north = to[1] - from[1];
  const steps = bend === 0 ? 1 : 64;
  return Array.from({ length: steps + 1 }, (_, step) => {
    const t = step / steps;
    const push = 2 * bend * t * (1 - t);
    return [
      from[0] + east * t - north * push,
      from[1] + north * t + east * push,
    ];
  });
}
