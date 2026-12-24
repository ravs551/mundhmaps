"use client";

import type { LineLayerSpecification } from "maplibre-gl";
import { createContext, useContext, useMemo, type ReactNode } from "react";

import type { LngLat } from "./engine";
import { measurePath } from "./path-geometry";
import { Pin, type PinProps } from "./pin";
import { useLayerId, useLayerPointer, useLayers } from "./use-layers";

export interface PathStroke {
  color?: string;
  width?: number;
  opacity?: number;
  /** Lengths of dash and gap, in line widths. */
  dash?: [number, number];
}

export interface PathProps extends PathStroke {
  /** From any routing service, or drawn by hand. */
  points: LngLat[];
  id?: string;
  /** Share already covered, 0 to 1. Draws that part again in `done`. */
  progress?: number;
  /** Stroke of the covered part. Unset values match the path. */
  done?: PathStroke;
  /** Bring this path in front of the others. */
  raised?: boolean;
  onSelect?: () => void;
  onHover?: (hovering: boolean) => void;
  below?: string;
  /** `PathPin`s. */
  children?: ReactNode;
}

type Stop = "start" | "end" | "progress" | number;

const Stops = createContext<((stop: Stop) => LngLat | undefined) | null>(null);

/** A line through places, such as a drive, a delivery or a trail. */
export function Path({
  points,
  id: givenId,
  progress,
  done,
  raised,
  onSelect,
  onHover,
  below,
  children,
  ...stroke
}: PathProps) {
  const id = useLayerId("path", givenId);
  const measured = useMemo(() => measurePath(points), [points]);
  const data = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: "FeatureCollection",
      features: [
        part("whole", points),
        part("done", progress === undefined ? [] : measured.upTo(progress)),
      ],
    }),
    [points, measured, progress],
  );

  const layers = [strokeLayer(`${id}-whole`, "whole", stroke)];
  if (progress !== undefined) {
    layers.push(
      strokeLayer(`${id}-done`, "done", {
        ...stroke,
        dash: undefined,
        ...done,
      }),
    );
  }
  useLayers(id, { data, below, layers }, raised);
  useLayerPointer(id, `${id}-whole`, Boolean(onSelect || onHover), {
    onSelect,
    onHover: (pointer) => onHover?.(pointer !== null),
  });

  const findStop = useMemo(
    () => (stop: Stop) => {
      if (stop === "start") return points[0];
      if (stop === "end") return points[points.length - 1];
      const share = stop === "progress" ? progress : stop;
      return share === undefined ? undefined : measured.pointAt(share);
    },
    [points, measured, progress],
  );
  return <Stops value={findStop}>{children}</Stops>;
}

export interface PathPinProps extends Omit<PinProps, "at"> {
  /** An end, the progress point, or a share of the length from 0 to 1. */
  stop: Stop;
}

/** A `Pin` that sits on the path around it, and moves with it. */
export function PathPin({ stop, ...pin }: PathPinProps) {
  const findStop = useContext(Stops);
  if (!findStop) throw new Error("PathPin needs a <Path> around it");
  const at = findStop(stop);
  return at ? <Pin at={at} {...pin} /> : null;
}

function part(name: string, coordinates: LngLat[]): GeoJSON.Feature {
  return {
    type: "Feature",
    properties: { part: name },
    geometry: {
      type: "LineString",
      coordinates: coordinates.length > 1 ? coordinates : [],
    },
  };
}

function strokeLayer(
  id: string,
  name: string,
  { color = "#c2187f", width = 4, opacity = 0.9, dash }: PathStroke,
) {
  return {
    id,
    type: "line",
    filter: ["==", ["get", "part"], name],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": color,
      "line-width": width,
      "line-opacity": opacity,
      ...(dash && { "line-dasharray": dash }),
    },
  } satisfies Omit<LineLayerSpecification, "source">;
}
