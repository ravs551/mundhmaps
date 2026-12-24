"use client";

import type {
  ExpressionSpecification,
  GeoJSONSource,
  Map as EngineMap,
} from "maplibre-gl";

import type { LngLat } from "./engine";
import { useMapView } from "./map-view";
import {
  useLayerId,
  useLayerPointer,
  useLayers,
  type LayerPointer,
} from "./use-layers";

type Properties = GeoJSON.GeoJsonProperties;

export interface ClusterStep {
  /** Smallest number of points this look is for. */
  from: number;
  color: string;
  /** Circle radius in pixels. */
  radius: number;
}

export interface ClustersProps<P extends Properties = Properties> {
  /** Points as GeoJSON, or a URL to load them from. */
  data: GeoJSON.FeatureCollection<GeoJSON.Point, P> | string;
  id?: string;
  /** Points closer than this many pixels are grouped. */
  reach?: number;
  /** Past this zoom every point stands alone. */
  maxZoom?: number;
  /** Looks by size, smallest first. */
  steps?: ClusterStep[];
  pointColor?: string;
  onSelectPoint?: (properties: P, at: LngLat) => void;
  /** Replaces the default, which zooms in until the group splits. */
  onSelectCluster?: (count: number, at: LngLat) => void;
}

const defaultSteps: ClusterStep[] = [
  { from: 0, color: "#2f8fbd", radius: 18 },
  { from: 100, color: "#23709a", radius: 26 },
  { from: 750, color: "#173049", radius: 36 },
];

/** Many points, grouped into counted circles until you zoom in. */
export function Clusters<P extends Properties = Properties>({
  data,
  id: givenId,
  reach = 50,
  maxZoom = 14,
  steps = defaultSteps,
  pointColor = steps[0].color,
  onSelectPoint,
  onSelectCluster,
}: ClustersProps<P>) {
  const { map, ready } = useMapView();
  const id = useLayerId("clusters", givenId);
  const [groups, points] = [`${id}-groups`, `${id}-points`];
  const grouped: ExpressionSpecification = ["has", "point_count"];

  useLayers(id, {
    data,
    cluster: { radius: reach, maxZoom },
    layers: [
      {
        id: points,
        type: "circle",
        filter: ["!", grouped],
        paint: {
          "circle-color": pointColor,
          "circle-radius": 5.5,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      },
      {
        id: groups,
        type: "circle",
        filter: grouped,
        paint: {
          "circle-color": bySize(steps, "color"),
          "circle-radius": bySize(steps, "radius"),
          "circle-opacity": 0.9,
          "circle-stroke-width": 3,
          "circle-stroke-color": "rgba(255, 255, 255, 0.55)",
        },
      },
      {
        id: `${id}-counts`,
        type: "symbol",
        filter: grouped,
        layout: {
          "text-field": ["get", "point_count_abbreviated"],
          "text-font": ready ? readFont(map) : [],
          "text-size": 12,
        },
        paint: { "text-color": "#ffffff" },
      },
    ],
  });

  useLayerPointer(id, groups, true, {
    onSelect: async ({ feature }) => {
      const at = placeOf(feature);
      if (onSelectCluster) {
        return onSelectCluster(feature.properties.point_count, at);
      }
      const zoom = await map
        .getSource<GeoJSONSource>(id)
        ?.getClusterExpansionZoom(feature.properties.cluster_id)
        // New data can remove the cluster between the click and the answer.
        .catch(() => undefined);
      if (zoom !== undefined) map.easeTo({ center: at, zoom });
    },
  });
  useLayerPointer(id, points, onSelectPoint !== undefined, {
    onSelect: ({ feature }) =>
      onSelectPoint?.(feature.properties as P, placeOf(feature)),
  });
  return null;
}

function bySize(steps: ClusterStep[], key: "color" | "radius") {
  const [first, ...rest] = steps;
  if (rest.length === 0) return first[key] as never;
  return [
    "step",
    ["get", "point_count"],
    first[key],
    ...rest.flatMap((step) => [step.from, step[key]]),
  ] as never;
}

function placeOf(feature: LayerPointer["feature"]) {
  return (feature.geometry as GeoJSON.Point).coordinates as LngLat;
}

/** Fonts come with the basemap, so use one it has: bold and upright if we can. */
function readFont(map: EngineMap): string[] {
  const rank = (font: string) =>
    (/italic|oblique/i.test(font) ? 0 : 2) + (/bold/i.test(font) ? 1 : 0);
  const fonts = map.getStyle().layers.flatMap((layer) => {
    const font = layer.type === "symbol" && layer.layout?.["text-font"];
    return Array.isArray(font) && typeof font[0] === "string" ? [font[0]] : [];
  });
  const [best = "Open Sans Regular"] = fonts.sort((a, b) => rank(b) - rank(a));
  return [best];
}
