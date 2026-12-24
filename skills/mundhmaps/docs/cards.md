# Cards

A box of anything, tied to a place.

```tsx
"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { MapCard, MapView, Pin } from "@/components/ui/map";

export default function CardsDemo() {
  const [open, setOpen] = useState(true);

  return (
    <MapView center={[-123.122, 49.287]} zoom={11.2}>
      <Pin
        at={[-123.1, 49.265]}
        label="Science centre"
        card={
          <>
            <b>Science centre</b>
            <p className="text-muted-foreground">Open 10 to 5</p>
          </>
        }
      />
      {open ? (
        <MapCard
          at={[-123.145, 49.3]}
          closable
          onClose={() => setOpen(false)}
          options={{ closeOnClick: false }}
        >
          <b className="pr-6">Stanley Park</b>
          <p className="text-muted-foreground">400 hectares of forest</p>
        </MapCard>
      ) : (
        <Button className="absolute top-3 left-3" onClick={() => setOpen(true)}>
          Show the park
        </Button>
      )}
    </MapView>
  );
}
```

There are two ways to show a card.

- **On a pin**, with `card`. It opens and closes when the pin is pressed.
- **On its own**, with `MapCard`. It is open for as long as you render it, so your state decides.

`MapCard` calls `onClose` when someone closes it. Clicking the map closes a card too; pass `options={{ closeOnClick: false }}` to keep it open.

## Card settings on a pin

Pass an object to set more than the content:

```tsx
<Pin
  at={[-123.1, 49.26]}
  label="Bakery"
  card={{ children: <Menu />, closable: true, className: "w-72" }}
/>
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `at` (required) | `LngLat` |  |  |
| `onClose` | `() => void` |  |  |
| `options` | `PopupOptions` |  | MapLibre popup options, such as `anchor` or `closeOnClick`. |

It also takes `children`, `className` and `closable`, which adds a close button.
