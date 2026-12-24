"use client";

import type { FillLayerSpecification } from "maplibre-gl";
import { useMemo } from "react";

import { dotted } from "./dot-geometry";
import { useMapView } from "./map-view";
import { useLayerId, useLayers } from "./use-layers";

export interface DotsProps {
  /** Shapes to fill with dots, usually countries. */
  data: GeoJSON.FeatureCollection;
  id?: string;
  /** Degrees between dots. Smaller is denser. */
  gap?: number;
  /** Dot width as a share of the gap, 0 to 1. */
  size?: number;
  /** MapLibre fill paint. */
  fill?: NonNullable<FillLayerSpecification["paint"]>;
  below?: string;
}

const tones = { light: "#94b7c9", dark: "#50708b" };

/** Shapes drawn as a grid of dots, on a flat map or a globe. */
export function Dots({
  data,
  id: givenId,
  gap = 3,
  size = 0.6,
  fill,
  below,
}: DotsProps) {
  const { globe, scheme } = useMapView();
  const id = useLayerId("dots", givenId);
  const dots = useMemo(
    () => dotted(data, { gap, size, globe }),
    [data, gap, size, globe],
  );
  useLayers(id, {
    data: dots,
    // Simplified outlines would turn small dots into diamonds.
    source: { tolerance: 0 },
    below,
    layers: [
      {
        id: `${id}-fill`,
        type: "fill",
        paint: { "fill-color": tones[scheme], ...fill },
      },
    ],
  });
  return null;
}
