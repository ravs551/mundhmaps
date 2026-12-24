# Shapes

Countries, zones and service areas, from GeoJSON.

```tsx
"use client";

import { useState } from "react";

import { MapView, Shapes } from "@/components/ui/map";

const countries =
  "https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson";

export default function ShapesDemo() {
  const [name, setName] = useState<string>();

  return (
    <MapView basemap="none" center={[10, 25]} zoom={0.9}>
      <Shapes<{ NAME: string }>
        data={countries}
        idKey="ADM0_A3"
        hoverFill={{ "fill-color": "#c2187f" }}
        onHover={(shape) => setName(shape?.properties.NAME)}
      />
      <p className="bg-background absolute top-3 left-3 rounded-lg border px-3 py-2 text-sm shadow-md">
        {name ?? "Point at a country"}
      </p>
    </MapView>
  );
}
```

Pass GeoJSON, or the address of a file. Shapes get a quiet fill and a thin outline that suit the theme, and you change them with [MapLibre paint](https://maplibre.org/maplibre-style-spec/layers/#fill).

Hover effects need `idKey`: the name of a property that is different for every shape.

## Coloring by value

Read a property in the paint. This shades by population, in steps:

```tsx
<Shapes
  data={countries}
  fill={{
    "fill-color": [
      "step",
      ["get", "population"],
      "#dcebf2",
      10_000_000,
      "#7fb7d1",
      100_000_000,
      "#23658a",
    ],
  }}
/>
```

The [World income](/pages/world-income) page does this with a legend.

> Use real color values here. The map is drawn outside the page, so it can't see CSS classes or variables such as `var(--primary)`.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `data` (required) | `\| GeoJSON.FeatureCollection<GeoJSON.Geometry, P> \| GeoJSON.Feature<GeoJSON.Geometry, P> \| GeoJSON.Geometry \| string` |  | GeoJSON, or a URL to load it from. |
| `id` | `string` |  |  |
| `idKey` | `string` |  | The property that tells shapes apart. Hover effects need it. |
| `fill` | `FillPaint \| false` |  | MapLibre fill paint, or `false` for outlines only. |
| `outline` | `LinePaint \| false` |  | MapLibre line paint, or `false` for no outline. |
| `hoverFill` | `FillPaint` |  | Fill paint for the shape under the cursor. |
| `onSelect` | `(pointer: ShapePointer<P>) => void` |  |  |
| `onHover` | `(pointer: ShapePointer<P> \| null) => void` |  | Called when the cursor enters a shape, and with `null` when it leaves. |
| `below` | `string` |  | Draw below this basemap or data layer. |
