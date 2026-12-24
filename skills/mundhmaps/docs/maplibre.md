# Using MapLibre directly

Add anything the kit has no part for.

```tsx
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
```

`useMapView` gives you the map itself. Wait for `ready` before you add layers, and take them away again in the cleanup. When the theme changes `ready` goes off and on, so your layer comes back on the new style.

Our basemaps name their tile source `world`. It follows the [OpenMapTiles](https://openmaptiles.org/schema/) layout, so buildings, parks and roads are there to use.

## Listening to the map

```tsx
function ClickLogger() {
  const { map } = useMapView();
  useEffect(() => {
    const log = (event: MapMouseEvent) => console.log(event.lngLat);
    map.on("click", log);
    return () => void map.off("click", log);
  }, [map]);
  return null;
}
```
