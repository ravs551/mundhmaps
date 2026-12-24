"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { MapView } from "@/components/ui/map";

export default function BasemapsDemo() {
  const [basemap, setBasemap] = useState<"coastal" | "quiet">("coastal");

  return (
    <MapView basemap={basemap} center={[-123.4, 48.9]} zoom={8}>
      <Button
        className="absolute top-3 left-3"
        onClick={() => setBasemap(basemap === "quiet" ? "coastal" : "quiet")}
      >
        Show {basemap === "quiet" ? "coastal" : "quiet"}
      </Button>
    </MapView>
  );
}
