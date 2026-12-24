# Arcs

Curved lines between two places.

```tsx
"use client";

import { useState } from "react";

import { Arcs, MapView, type Arc } from "@/components/ui/map";

const shipments: (Arc & { cargo: string })[] = [
  { id: 1, from: [-123.1, 49.3], to: [139.7, 35.6], cargo: "Lumber" },
  { id: 2, from: [-123.1, 49.3], to: [174.8, -36.8], cargo: "Paper" },
  { id: 3, from: [-123.1, 49.3], to: [-70.6, -33.4], cargo: "Potash" },
];

export default function ArcsDemo() {
  const [over, setOver] = useState<(typeof shipments)[number] | null>(null);

  return (
    <MapView basemap="quiet" center={[-150, 10]} zoom={0.9} renderWorldCopies>
      <Arcs
        arcs={shipments}
        hoverLine={{ "line-color": "#c2187f", "line-width": 4 }}
        onHover={setOver}
      />
      <p className="bg-background absolute top-3 left-3 rounded-lg border px-3 py-2 text-sm shadow-md">
        {over ? over.cargo : "Point at a line"}
      </p>
    </MapView>
  );
}
```

Each arc needs an `id`, a `from` and a `to`. They take the short way round the world, so Vancouver to Tokyo crosses the Pacific.

`onHover` and `onSelect` give you back your own object, with any extra fields you put on it.

## Styling by value

Extra fields can also drive the look. `line` takes [MapLibre line paint](https://maplibre.org/maplibre-style-spec/layers/#line), and `["get", "tons"]` reads the field `tons`:

```tsx
<Arcs
  arcs={shipments}
  line={{
    "line-width": ["interpolate", ["linear"], ["get", "tons"], 0, 1, 500, 8],
  }}
/>
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `arcs` (required) | `A[]` |  | Extra fields on an arc can be read in `line`, with `["get", "field"]`. |
| `id` | `string` |  |  |
| `bend` | `number` | `0.2` | How far arcs lean from a straight line. Negative leans the other way. |
| `line` | `LinePaint` |  | MapLibre line paint. |
| `hoverLine` | `LinePaint` |  | Line paint for the arc under the cursor. |
| `onSelect` | `(arc: A, at: LngLat) => void` |  |  |
| `onHover` | `(arc: A \| null, at?: LngLat) => void` |  | Called when the cursor enters an arc, and with `null` when it leaves. |
| `below` | `string` |  |  |
