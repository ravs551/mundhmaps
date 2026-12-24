# Tools

Buttons for zoom, compass, location and full screen.

```tsx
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
```

List the tools you want in `tools`, in the order they should appear.

- The compass turns with the map. Pressing it faces north again.
- The location button asks the browser first. Tell people what went wrong in `onLocateError`: they may have said no.
- The full screen button hides itself where it can't work, such as on iPhones.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `tools` | `MapTool[]` | `["zoom"]` | Which buttons to show, in this order. |
| `corner` | `keyof typeof corners` | `"bottom-right"` |  |
| `className` | `string` |  |  |
| `onLocate` | `(at: LngLat) => void` |  |  |
| `onLocateError` | `(error: GeolocationPositionError) => void` |  |  |
