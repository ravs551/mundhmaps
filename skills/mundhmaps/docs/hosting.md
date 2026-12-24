# Hosting

Before you go live: credits, security rules and speed.

## Credits

Leave the line with OpenStreetMap and OpenFreeMap on the map. Their data is free to use as long as you name them.

## Content Security Policy

If your site sends a `Content-Security-Policy`, allow these:

```text
worker-src blob:;
script-src https://unpkg.com;
connect-src https://tiles.openfreemap.org https://unpkg.com;
img-src data: blob:;
```

MapLibre works in a background worker, which the kit loads from unpkg. To serve it yourself, copy it to your own site:

```bash
cp node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs public/
```

Then set it before the first map shows. In the policy, drop unpkg and use `worker-src 'self' blob:`.

```tsx
import { setMapWorker } from "@/components/ui/map";

setMapWorker("/maplibre-gl-worker.mjs");
```

Copy the file again whenever you update `maplibre-gl`: the two versions have to match.

## Speed

- A page can hold about eight maps at once, because browsers limit WebGL. Show maps in a long list only when they are near the screen.
- Use [clusters](/docs/clusters) rather than hundreds of pins.
- On a page people scroll, pass `cooperativeGestures`. Scrolling then moves the page, and Ctrl with scroll zooms the map.

## Relying on the tiles

OpenFreeMap is a free public service without a guarantee. If your business depends on the map, host tiles yourself or pay a provider, and pass their style to [`basemap`](/docs/basemaps).
