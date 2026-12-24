"use client";

import { useEffect } from "react";

import { MapView, useMapView } from "@/components/ui/map";

export default function CustomLayerDemo() {
  return (
    <MapView center={[-123.118, 49.283]} zoom={15} pitch={55} bearing={-20}>
      <Towers />
    </MapView>
  );
}

function Towers() {
  const { map, ready } = useMapView();

  useEffect(() => {
    if (!ready) return;
    map.addLayer({
      id: "towers",
      type: "fill-extrusion",
      source: "world",
      "source-layer": "building",
      paint: {
        "fill-extrusion-color": "#8fc0d6",
        "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
        "fill-extrusion-opacity": 0.85,
      },
    });
    return () => {
      if (map.getLayer("towers")) map.removeLayer("towers");
    };
  }, [map, ready]);

  return null;
}
