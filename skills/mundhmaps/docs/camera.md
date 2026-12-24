# Moving the camera

Move the map from your own code.

## Move it once

Take a `ref` to the map and call any [MapLibre method](https://maplibre.org/maplibre-gl-js/docs/API/classes/Map/):

```tsx
const map = useRef<MapInstance>(null);

<Button onClick={() => map.current?.flyTo({ center: [2.35, 48.86], zoom: 11 })}>
  Go to Paris
</Button>
<MapView ref={map} />
```

The `ref` is empty until the map has loaded, so keep the `?.`.

## Keep it in state

```tsx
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
```

Pass `camera` and `onCameraChange` together, and your state is in charge. Set only what you need; the rest stays as it is.

`onCameraChange` also works alone, to follow along. The [Shop finder](/pages/shop-finder) sorts its list that way.

## Fit everything in

```tsx
<MapView
  bounds={[
    [-124.0, 48.3],
    [-122.2, 49.4],
  ]}
  fitBoundsOptions={{ padding: 40 }}
/>
```

The first pair is the south-west corner, the second the north-east.
