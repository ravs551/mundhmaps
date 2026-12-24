"use client";

import type {
  FillLayerSpecification,
  LineLayerSpecification,
} from "maplibre-gl";

import type { LngLat } from "./engine";
import { useMapView } from "./map-view";
import {
  useLayerId,
  useLayerPointer,
  useLayers,
  whenHovered,
} from "./use-layers";

type FillPaint = NonNullable<FillLayerSpecification["paint"]>;
type LinePaint = NonNullable<LineLayerSpecification["paint"]>;
type Properties = GeoJSON.GeoJsonProperties;

export interface ShapePointer<P extends Properties = Properties> {
  properties: P;
  at: LngLat;
}

export interface ShapesProps<P extends Properties = Properties> {
  /** GeoJSON, or a URL to load it from. */
  data:
    | GeoJSON.FeatureCollection<GeoJSON.Geometry, P>
    | GeoJSON.Feature<GeoJSON.Geometry, P>
    | GeoJSON.Geometry
    | string;
  id?: string;
  /** The property that tells shapes apart. Hover effects need it. */
  idKey?: string;
  /** MapLibre fill paint, or `false` for outlines only. */
  fill?: FillPaint | false;
  /** MapLibre line paint, or `false` for no outline. */
  outline?: LinePaint | false;
  /** Fill paint for the shape under the cursor. */
  hoverFill?: FillPaint;
  onSelect?: (pointer: ShapePointer<P>) => void;
  /** Called when the cursor enters a shape, and with `null` when it leaves. */
  onHover?: (pointer: ShapePointer<P> | null) => void;
  /** Draw below this basemap or data layer. */
  below?: string;
}

const tones = {
  light: { fill: "#d2e2eb", outline: "#ffffff" },
  dark: { fill: "#2b435a", outline: "#0d1c2e" },
};

/** Countries, zones, service areas: any GeoJSON as filled, outlined shapes. */
export function Shapes<P extends Properties = Properties>({
  data,
  id: givenId,
  idKey,
  fill,
  outline,
  hoverFill,
  onSelect,
  onHover,
  below,
}: ShapesProps<P>) {
  const id = useLayerId("shapes", givenId);
  const tone = tones[useMapView().scheme];
  const fillId = `${id}-fill`;

  useLayers(id, {
    data,
    source: idKey ? { promoteId: idKey } : undefined,
    below,
    layers: [
      ...(fill === false
        ? []
        : [
            {
              id: fillId,
              type: "fill" as const,
              paint: whenHovered<FillPaint>(
                { "fill-color": tone.fill, ...fill },
                hoverFill,
              ),
            },
          ]),
      ...(outline === false
        ? []
        : [
            {
              id: `${id}-outline`,
              type: "line" as const,
              paint: {
                "line-color": tone.outline,
                "line-width": 0.5,
                ...outline,
              },
            },
          ]),
    ],
  });

  useLayerPointer(
    id,
    fillId,
    fill !== false && Boolean(onSelect || onHover || hoverFill),
    {
      onSelect: ({ feature, at }) =>
        onSelect?.({ properties: feature.properties as P, at }),
      onHover: (pointer) =>
        onHover?.(
          pointer && {
            properties: pointer.feature.properties as P,
            at: pointer.at,
          },
        ),
    },
  );
  return null;
}
