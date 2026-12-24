# Legend

Say what the colors mean, and let people switch layers.

```tsx
"use client";

import { useState } from "react";

import { Arcs, MapLegend, MapView, Pin } from "@/components/ui/map";

export default function LegendDemo() {
  const [shown, setShown] = useState(["harbours", "ferries"]);

  return (
    <MapView center={[-123.6, 49.05]} zoom={7.6}>
      {shown.includes("ferries") && (
        <Arcs
          arcs={[{ id: 1, from: [-123.95, 49.19], to: [-123.27, 49.38] }]}
        />
      )}
      {shown.includes("harbours") && (
        <>
          <Pin at={[-123.95, 49.19]} label="Nanaimo" />
          <Pin at={[-123.27, 49.38]} label="Horseshoe Bay" />
        </>
      )}
      <MapLegend
        className="absolute top-3 left-3 w-44"
        title="Show"
        items={[
          { id: "harbours", label: "Harbours", color: "#c2187f" },
          { id: "ferries", label: "Ferries", color: "#2f8fbd", symbol: "line" },
        ]}
        value={shown}
        onValueChange={setShown}
      />
    </MapView>
  );
}
```

Without `value`, the legend is a plain key. With `value` and `onValueChange`, every row gets a checkbox, and you decide what to draw.

Match each item's `color` and `symbol` to its layer. Symbols are `point`, `line`, `dashed`, `area` and `cluster`.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` (required) | `LegendItem[]` |  |  |
| `value` | `string[]` |  | Ids of the items that are on. Leave out for a legend without checkboxes. |
| `onValueChange` | `(value: string[]) => void` |  | Called with the new ids when an item is switched on or off. |
| `title` | `string` | `"Legend"` |  |
| `className` | `string` |  |  |
| `children` | `ReactNode` |  |  |
