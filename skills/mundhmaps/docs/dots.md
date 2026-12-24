# Dots

Countries drawn as a grid of dots, flat or on a globe.

```tsx
"use client";

import { Dots, MapView, useGeoJSON } from "@/components/ui/map";

const countries =
  "https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson";

export default function DotsDemo() {
  const { data } = useGeoJSON(countries);

  return (
    <MapView basemap="none" globe center={[-95, 35]} zoom={1.3} busy={!data}>
      {data && (
        <Dots
          data={data}
          gap={2}
          fill={{
            "fill-color": [
              "match",
              ["get", "ADM0_A3"],
              "CAN",
              "#c2187f",
              "#94b7c9",
            ],
          }}
        />
      )}
    </MapView>
  );
}
```

`Dots` fills shapes with evenly spaced dots. It works on a flat map and on a globe, where rows close up towards the poles so the spacing looks even.

It needs the shapes themselves, not an address. `useGeoJSON` loads them and returns `data`, or `error` if that fails.

Every dot keeps the properties of its shape, so you can color one country, as here.

> A smaller `gap` means many more dots. Halving it makes four times as many.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `data` (required) | `GeoJSON.FeatureCollection` |  | Shapes to fill with dots, usually countries. |
| `id` | `string` |  |  |
| `gap` | `number` | `3` | Degrees between dots. Smaller is denser. |
| `size` | `number` | `0.6` | Dot width as a share of the gap, 0 to 1. |
| `fill` | `NonNullable<FillLayerSpecification["paint"]>` |  | MapLibre fill paint. |
| `below` | `string` |  |  |
