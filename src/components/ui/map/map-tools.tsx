"use client";

import {
  Compass,
  LoaderCircle,
  LocateFixed,
  Maximize,
  Minus,
  Plus,
} from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps } from "react";

import { cn } from "@/lib/utils";
import type { LngLat } from "./engine";
import { useMapView } from "./map-view";

export type MapTool = "zoom" | "compass" | "locate" | "fullscreen";

export interface MapToolsProps {
  /** Which buttons to show, in this order. */
  tools?: MapTool[];
  corner?: keyof typeof corners;
  className?: string;
  onLocate?: (at: LngLat) => void;
  onLocateError?: (error: GeolocationPositionError) => void;
}

const corners = {
  "top-left": "top-3 left-3",
  "top-right": "top-3 right-3",
  // Clear of the attribution, which spans the bottom of a narrow map.
  "bottom-left": "bottom-11 left-3",
  "bottom-right": "right-3 bottom-11",
};

/** Buttons for moving around the map. */
export function MapTools({
  tools = ["zoom"],
  corner = "bottom-right",
  className,
  onLocate,
  onLocateError,
}: MapToolsProps) {
  return (
    <div className={cn("absolute z-10 grid gap-2", corners[corner], className)}>
      {tools.map((tool) => {
        if (tool === "zoom") return <ZoomTool key={tool} />;
        if (tool === "compass") return <CompassTool key={tool} />;
        if (tool === "fullscreen") return <FullscreenTool key={tool} />;
        return <LocateTool key={tool} {...{ onLocate, onLocateError }} />;
      })}
    </div>
  );
}

function ZoomTool() {
  const { map } = useMapView();
  return (
    <div className={cn(plate, "divide-y")}>
      <ToolButton aria-label="Zoom in" onClick={() => map.zoomIn()}>
        <Plus />
      </ToolButton>
      <ToolButton aria-label="Zoom out" onClick={() => map.zoomOut()}>
        <Minus />
      </ToolButton>
    </div>
  );
}

function CompassTool() {
  const { map } = useMapView();
  const needle = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Straight to the element: this runs on every frame of a turn.
    const turn = () => {
      if (!needle.current) return;
      needle.current.style.rotate = `${-45 - map.getBearing()}deg`;
    };
    turn();
    map.on("rotate", turn);
    return () => void map.off("rotate", turn);
  }, [map]);

  return (
    <div className={plate}>
      <ToolButton aria-label="Face north" onClick={() => map.resetNorthPitch()}>
        <span ref={needle}>
          <Compass />
        </span>
      </ToolButton>
    </div>
  );
}

function LocateTool({
  onLocate,
  onLocateError,
}: Pick<MapToolsProps, "onLocate" | "onLocateError">) {
  const { map } = useMapView();
  const [asking, setAsking] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => void (mounted.current = false);
  }, []);

  async function locate() {
    setAsking(true);
    try {
      const { coords } = await askLocation();
      if (!mounted.current) return;
      const at: LngLat = [coords.longitude, coords.latitude];
      map.flyTo({ center: at, zoom: 14 });
      onLocate?.(at);
    } catch (error) {
      if (mounted.current) onLocateError?.(error as GeolocationPositionError);
    } finally {
      if (mounted.current) setAsking(false);
    }
  }

  return (
    <div className={plate}>
      <ToolButton
        aria-label="Find my location"
        disabled={asking}
        onClick={locate}
      >
        {asking ? <LoaderCircle className="animate-spin" /> : <LocateFixed />}
      </ToolButton>
    </div>
  );
}

function FullscreenTool() {
  const { map } = useMapView();
  // Missing on iPhones, and in frames that don't allow it.
  if (!document.fullscreenEnabled) return null;

  const toggle = () =>
    (document.fullscreenElement
      ? document.exitFullscreen()
      : map.getContainer().requestFullscreen()
    ).catch(() => {}); // Refused by the browser: nothing changes.

  return (
    <div className={plate}>
      <ToolButton aria-label="Toggle fullscreen" onClick={toggle}>
        <Maximize />
      </ToolButton>
    </div>
  );
}

const plate =
  "bg-background overflow-hidden rounded-lg border shadow-md shadow-black/5";

function ToolButton(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className="hover:bg-accent focus-visible:ring-ring grid size-9 cursor-pointer place-items-center outline-none focus-visible:ring-2 focus-visible:ring-inset disabled:opacity-50 [&_svg]:size-4"
      {...props}
    />
  );
}

// Browsers wait forever on an ignored permission prompt unless told not to.
const askLocation = () =>
  new Promise<GeolocationPosition>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      timeout: 10_000,
    }),
  );
