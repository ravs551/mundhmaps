"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "./map.css";
import type {
  Map as EngineMap,
  MapOptions,
  StyleSpecification,
} from "maplibre-gl";
import {
  createContext,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";

import { cn } from "@/lib/utils";
import {
  basemaps,
  emptyStyles,
  type BasemapName,
  type Scheme,
} from "./basemap";
import { loadEngine, type Engine, type LngLat } from "./engine";
import { useLatest } from "./use-latest";
import { useScheme } from "./use-scheme";

/** The underlying MapLibre map, as given by `ref`. */
export type MapInstance = EngineMap;

export interface Camera {
  center: LngLat;
  zoom: number;
  bearing: number;
  pitch: number;
}

type Style = string | StyleSpecification;

export interface MapViewProps extends Omit<
  MapOptions,
  "container" | "style" | "projection"
> {
  /** The MapLibre map, once it has loaded. */
  ref?: Ref<EngineMap>;
  children?: ReactNode;
  className?: string;
  /** What to draw under your data. `none` leaves the canvas empty. */
  basemap?: BasemapName | "none" | { light: Style; dark: Style };
  /** Show the world as a globe instead of a flat map. */
  globe?: boolean;
  /** Fix the theme. By default it follows the page. */
  scheme?: Scheme;
  /** Drive the camera yourself, together with `onCameraChange`. */
  camera?: Partial<Camera>;
  onCameraChange?: (camera: Camera) => void;
  /** Keep the loading dots on while your own data loads. */
  busy?: boolean;
  /**
   * Shown when the map can't start, for example in a browser without WebGL. A
   * short message if you leave it out.
   */
  fallback?: ReactNode;
}

interface MapScope {
  map: EngineMap;
  engine: Engine;
  /** True while the style is in place, so layers can be added. */
  ready: boolean;
  globe: boolean;
  scheme: Scheme;
}

const Scope = createContext<MapScope | null>(null);

/** The MapLibre map around this component, for anything we don't cover. */
export function useMapView() {
  const scope = useContext(Scope);
  if (!scope) throw new Error("useMapView needs a <MapView> around it");
  return scope;
}

export function MapView({
  ref,
  children,
  className,
  basemap = "coastal",
  globe = false,
  scheme: fixedScheme,
  camera,
  onCameraChange,
  busy = false,
  fallback = <NoMap />,
  ...options
}: MapViewProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<{ map: EngineMap; engine: Engine }>();
  // The style on the map: undefined before the first, null between two.
  const [drawn, setDrawn] = useState<string | null>();
  const [failed, setFailed] = useState(false);
  const scheme = useScheme(fixedScheme);
  const style = pickStyle(basemap, globe)[scheme];
  const styleKey = typeof style === "string" ? style : JSON.stringify(style);
  const requested = useRef(styleKey);
  const ready = drawn === styleKey;
  const steering = useRef(false);

  const latest = useLatest({
    style,
    styleKey,
    options,
    camera,
    onCameraChange,
  });

  useImperativeHandle(ref, () => live?.map as EngineMap, [live]);

  useEffect(() => {
    let map: EngineMap | undefined;
    let gone = false;

    async function start() {
      const engine = await loadEngine();
      if (gone || !frame.current) return;
      const { style, styleKey, options, camera } = latest.current;
      requested.current = styleKey;
      map = new engine.Map({
        renderWorldCopies: false,
        attributionControl: { compact: true },
        ...options,
        ...camera,
        container: frame.current,
        style,
      });
      // Without WebGL2 MapLibre returns a map that can't paint.
      if (!map.painter) throw new engine.GPUInitializationError({}, null);

      let opened = false;
      const drawn = () => opened && setDrawn(requested.current);
      map.on("load", () => {
        opened = true;
        drawn();
      });
      map.on("style.load", drawn);
      map.on("styledataloading", () => opened && setDrawn(null));
      map.on("move", () => {
        if (!steering.current)
          latest.current.onCameraChange?.(readCamera(map!));
      });
      setLive({ map, engine });
    }

    // The page around the map keeps working, so this only goes to the console.
    start().catch((error) => {
      if (gone) return;
      console.warn("The map could not start.", error);
      setFailed(true);
    });

    return () => {
      gone = true;
      map?.remove();
      setLive(undefined);
      setDrawn(undefined);
      setFailed(false);
    };
  }, [latest]);

  // A new style wipes every layer. `ready` is already false in this render, so
  // the children have taken theirs down by the time this runs.
  useEffect(() => {
    if (!live || drawn === undefined || requested.current === styleKey) return;
    requested.current = styleKey;
    live.map.setStyle(latest.current.style, { diff: false });
  }, [live, drawn, styleKey, latest]);

  // Leaves the projection alone until `globe` is used, as a style can set one.
  const wasGlobe = useRef(false);
  useEffect(() => {
    if (!live || !ready || (!globe && !wasGlobe.current)) return;
    wasGlobe.current = globe;
    live.map.setProjection({ type: globe ? "globe" : "mercator" });
  }, [live, ready, globe]);

  useEffect(() => {
    if (!live || !camera || !latest.current.onCameraChange) return;
    if (live.map.isMoving()) return;
    const now = readCamera(live.map);
    const next = { ...now, ...camera };
    if (String(Object.values(next)) === String(Object.values(now))) return;
    steering.current = true;
    live.map.jumpTo(next);
    steering.current = false;
  }, [live, camera, latest]);

  const scope = useMemo(
    () => live && { ...live, ready, globe, scheme },
    [live, ready, globe, scheme],
  );

  return (
    <div ref={frame} className={cn("relative size-full", className)}>
      {failed ? fallback : (busy || drawn === undefined) && <LoadingDots />}
      {scope && <Scope value={scope}>{children}</Scope>}
    </div>
  );
}

function NoMap() {
  return (
    <p className="bg-muted text-muted-foreground absolute inset-0 grid place-items-center p-6 text-center text-sm">
      This browser can&apos;t draw the map. Try another one, or turn on hardware
      acceleration.
    </p>
  );
}

function LoadingDots() {
  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-0 z-10 grid place-items-center"
    >
      <span className="sr-only">Loading map</span>
      <span aria-hidden className="flex gap-1.5">
        {[0, 150, 300].map((delay) => (
          <i
            key={delay}
            style={{ animationDelay: `${delay}ms` }}
            className="bg-primary/60 size-2 animate-pulse rounded-full"
          />
        ))}
      </span>
    </div>
  );
}

function pickStyle(
  basemap: NonNullable<MapViewProps["basemap"]>,
  globe: boolean,
): Record<Scheme, Style> {
  if (typeof basemap === "object") return basemap;
  if (basemap !== "none") return basemaps[basemap];
  const style = emptyStyles[globe ? "globe" : "flat"];
  return { light: style, dark: style };
}

function readCamera(map: EngineMap): Camera {
  const { lng, lat } = map.getCenter();
  return {
    center: [lng, lat],
    zoom: map.getZoom(),
    bearing: map.getBearing(),
    pitch: map.getPitch(),
  };
}
