"use client";

import { useState } from "react";

import { MapView, type Camera } from "@/components/ui/map";

export default function CameraDemo() {
  const [camera, setCamera] = useState<Partial<Camera>>({
    center: [-123.12, 49.28],
    zoom: 10,
  });

  return (
    <MapView camera={camera} onCameraChange={setCamera}>
      <label className="bg-background absolute top-3 left-3 rounded-lg border px-3 py-2 text-sm shadow-md">
        Zoom {camera.zoom?.toFixed(1)}
        <input
          type="range"
          min={2}
          max={16}
          step={0.1}
          value={camera.zoom}
          onChange={(event) =>
            setCamera({ ...camera, zoom: Number(event.target.value) })
          }
          className="accent-primary block"
        />
      </label>
    </MapView>
  );
}
