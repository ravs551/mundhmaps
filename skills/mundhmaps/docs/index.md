# Start here

What the map kit is, and what you can build with it.

Mundh Maps gives you map components for React. You add them with one command, and from then on they are your files: read them, restyle them, or take out what you don't need.

```tsx
import { MapTools, MapView } from "@/components/ui/map";

export default function MapDemo() {
  return (
    <MapView center={[-123.12, 49.28]} zoom={11}>
      <MapTools />
    </MapView>
  );
}
```

- Maps are drawn by [MapLibre GL](https://maplibre.org), the open map engine. You can always reach the engine itself.
- Streets and place names come from [OpenStreetMap](https://www.openstreetmap.org), through [OpenFreeMap](https://openfreemap.org). There is no API key and no account.
- Colors, corners and fonts follow your [shadcn/ui](https://ui.shadcn.com) theme, in light and dark.

## The parts

| Part | Use it for |
| --- | --- |
| [Map](/docs/map) | The map itself |
| [Pins](/docs/pins) | Places, with hints and cards |
| [Cards](/docs/cards) | A box of anything, tied to a place |
| [Tools](/docs/tools) | Zoom, compass, location, full screen |
| [Paths](/docs/paths) | Drives, deliveries and trails, with progress |
| [Arcs](/docs/arcs) | Flights and shipments |
| [Shapes](/docs/shapes) | Countries, zones, service areas |
| [Dots](/docs/dots) | A dotted world |
| [Clusters](/docs/clusters) | Hundreds or thousands of points |
| [Legend](/docs/legend) | What the colors mean, with switches |

If you want a whole page to start from, look at the [map pages](/pages).
