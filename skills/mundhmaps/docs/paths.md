# Paths

Lines through places: a drive, a delivery, a trail.

```tsx
import { MapView, Path, PathPin, type LngLat } from "@/components/ui/map";

const seawall: LngLat[] = [
  [-123.1339, 49.2934],
  [-123.1273, 49.2972],
  [-123.1177, 49.3012],
  [-123.1243, 49.3047],
  [-123.1365, 49.3108],
  [-123.1415, 49.3137],
  [-123.1524, 49.3103],
  [-123.1566, 49.3034],
  [-123.1521, 49.2959],
  [-123.1436, 49.2894],
];

export default function PathDemo() {
  return (
    <MapView center={[-123.137, 49.3015]} zoom={12.1}>
      <Path points={seawall}>
        <PathPin stop="start" label="Start" hint="Start here" />
        <PathPin stop="end" label="End" hint="Swim at the end" />
      </Path>
    </MapView>
  );
}
```

`Path` draws a line through `points`. A `PathPin` inside it is a [pin](/docs/pins) that finds its own place: at the `start`, the `end`, or part of the way, such as `0.5` for the middle.

## Progress

```tsx
"use client";

import { Truck } from "lucide-react";
import { useState } from "react";

import { MapView, Path, PathPin, type LngLat } from "@/components/ui/map";

const drive: LngLat[] = [
  [-122.3045, 49.0504],
  [-122.3855, 49.0594],
  [-122.6147, 49.1496],
  [-122.7629, 49.1885],
  [-122.817, 49.2256],
  [-122.904, 49.2462],
  [-123.004, 49.259],
  [-123.1202, 49.2824],
];

export default function PathProgressDemo() {
  const [share, setShare] = useState(0.6);

  return (
    <MapView center={[-122.71, 49.15]} zoom={8.1}>
      <Path
        points={drive}
        color="#8fb4c6"
        progress={share}
        done={{ color: "#c2187f" }}
      >
        <PathPin stop="progress" label="Van">
          <span className="grid size-8 place-items-center rounded-full border-2 border-white bg-[#c2187f] text-white shadow-md">
            <Truck className="size-4" />
          </span>
        </PathPin>
      </Path>
      <input
        type="range"
        aria-label="Progress"
        min={0}
        max={1}
        step={0.01}
        value={share}
        onChange={(event) => setShare(Number(event.target.value))}
        className="accent-primary absolute top-4 left-4 w-48"
      />
    </MapView>
  );
}
```

Set `progress` from 0 to 1 and the covered part is drawn again on top, in the look you give `done`. A `PathPin` with `stop="progress"` travels along.

## Following real roads

The kit draws lines but doesn't find routes. Any routing service will do. This asks the public [OSRM](https://project-osrm.org) server, which is fine for trying things out but not for a busy site:

```tsx
const stops = "-122.30,49.05;-123.12,49.28";
const answer = await fetch(
  `https://router.project-osrm.org/route/v1/driving/${stops}?overview=full&geometries=geojson`,
);
const { routes } = await answer.json();
const points = routes[0].geometry.coordinates;
```

## Several paths

Each `Path` is separate. Pass `raised` to the chosen one to bring it to the front, and `onSelect` to choose by pressing the line.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `points` (required) | `LngLat[]` |  | From any routing service, or drawn by hand. |
| `id` | `string` |  |  |
| `progress` | `number` |  | Share already covered, 0 to 1. Draws that part again in `done`. |
| `done` | `PathStroke` |  | Stroke of the covered part. Unset values match the path. |
| `raised` | `boolean` |  | Bring this path in front of the others. |
| `onSelect` | `() => void` |  |  |
| `onHover` | `(hovering: boolean) => void` |  |  |
| `below` | `string` |  |  |
| `children` | `ReactNode` |  | `PathPin`s. |

`Path` also takes the stroke settings, and so does `done`:

- `color`: any CSS color.
- `width`: in pixels.
- `opacity`: 0 to 1.
- `dash`: lengths of dash and gap, such as `[2, 1]`.

### PathPin

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `stop` (required) | `Stop` |  | An end, the progress point, or a share of the length from 0 to 1. |

Everything a `Pin` takes works here too, apart from `at`.
