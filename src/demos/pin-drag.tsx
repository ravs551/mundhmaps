"use client";

import { useState } from "react";

import { MapView, Pin, type LngLat } from "@/components/ui/map";

export default function PinDragDemo() {
  const [at, setAt] = useState<LngLat>([-123.12, 49.28]);

  return (
    <MapView center={at} zoom={11}>
      <Pin at={at} label="Meeting point" onDrag={setAt} />
      <output className="bg-background absolute top-3 left-3 rounded-lg border px-3 py-2 text-sm tabular-nums shadow-md">
        {at.map((degrees) => degrees.toFixed(4)).join(", ")}
      </output>
    </MapView>
  );
}
