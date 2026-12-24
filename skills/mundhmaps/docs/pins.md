# Pins

Mark a place, and say something about it.

```tsx
import { Coffee } from "lucide-react";

import { MapView, Pin } from "@/components/ui/map";

export default function PinsDemo() {
  return (
    <MapView center={[-123.104, 49.279]} zoom={11.2}>
      <Pin at={[-123.139, 49.288]} label="Seawall" hint="Good for a run" />
      <Pin at={[-123.07, 49.27]} caption="Roastery" captionSide="below">
        <span className="bg-primary text-primary-foreground grid size-9 place-items-center rounded-full border-2 border-white shadow-md">
          <Coffee className="size-4" />
        </span>
      </Pin>
    </MapView>
  );
}
```

A `Pin` without children is a dot. With children, it looks like whatever you put in.

- `hint` shows when someone points at the pin or reaches it with the keyboard.
- `caption` is always visible.
- `card` opens when the pin is pressed. See [Cards](/docs/cards).

> Give every pin that shows no text a `label`. Screen readers read it out.

## Moving pins

```tsx
"use client";

import { useState } from "react";

import { MapView, Pin, type LngLat } from "@/components/ui/map";

export default function PinDragDemo() {
  const [at, setAt] = useState<LngLat>([-123.12, 49.28]);

  return (
    <MapView center={at} zoom={11}>
      <Pin at={at} label="Meeting point" onDrag={setAt} />
      <output className="bg-background absolute top-3 left-3 rounded-lg border px-3 py-2 text-sm tabular-nums shadow-md">
        {at.map((degrees) => degrees.toFixed(4)).join(", ")}
      </output>
    </MapView>
  );
}
```

A pin can be dragged as soon as you pass `onDrag` or `onMove`. `onDrag` runs all the way, `onMove` once, at the end. Put the new place in state, or the pin goes back on the next render.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `at` (required) | `LngLat` |  |  |
| `children` | `ReactNode` |  | What the pin looks like. A dot if you leave it out. |
| `className` | `string` |  |  |
| `label` | `string` |  | Read out by screen readers. Needed when the pin shows no text. |
| `caption` | `ReactNode` |  | Small text next to the pin, always visible. |
| `captionSide` | `"above" \| "below"` | `"above"` |  |
| `hint` | `ReactNode` |  | Shows on hover and keyboard focus. |
| `card` | `ReactNode \| CardFrameProps` |  | Opens when the pin is pressed. Pass props to style the card. |
| `onSelect` | `() => void` |  |  |
| `onHover` | `(hovering: boolean) => void` |  |  |
| `onMove` | `(at: LngLat) => void` |  | Makes the pin draggable. Called where it was dropped. |
| `onDrag` | `(at: LngLat) => void` |  | Called while it is dragged. |
| `options` | `Omit<MarkerOptions, "element" \| "draggable">` |  | MapLibre marker options that don't change, such as `anchor`. |
