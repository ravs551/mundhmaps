"use client";

import { useState } from "react";

import { MapTools, MapView, Pin, type LngLat } from "@/components/ui/map";

export default function ToolsDemo() {
  const [me, setMe] = useState<LngLat>();

  return (
    <MapView center={[-119.5, 49.88]} zoom={9} bearing={-30} pitch={40}>
      <MapTools
        corner="top-right"
        tools={["zoom", "compass", "locate", "fullscreen"]}
        onLocate={setMe}
        onLocateError={() => alert("We couldn't get your location.")}
      />
      {me && <Pin at={me} label="You" />}
    </MapView>
  );
}
