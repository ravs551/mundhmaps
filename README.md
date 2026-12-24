<p align="center">
  <a href="https://mundhmaps.pages.dev">
    <img src="public/share.png" alt="Mundh Maps: a route from Abbotsford to Vancouver" />
  </a>
</p>

# Mundh Maps

Map components for React that live in your own code. Pins, paths, arcs, shapes, clusters and a dotted globe, styled by your [shadcn/ui](https://ui.shadcn.com) theme and drawn by [MapLibre GL](https://maplibre.org). No API key.

**[Docs](https://mundhmaps.pages.dev/docs)** | **[Map pages](https://mundhmaps.pages.dev/pages)** | **[About](https://mundhmaps.pages.dev/about)** | **[Support the project](https://mundhmaps.pages.dev/support)**

## Add it

```bash
npx shadcn@latest add https://mundhmaps.pages.dev/r/map.json
```

```tsx
import { MapView, Pin } from "@/components/ui/map";

<div className="h-96">
  <MapView center={[-122.3045, 49.0504]} zoom={11}>
    <Pin at={[-122.3045, 49.0504]} label="Our office" card="Open 9 to 5" />
  </MapView>
</div>;
```

You need React 19, Tailwind CSS and shadcn/ui.

## Why it exists

[Shaxx Digital](https://shaxx.ca) builds websites and software for businesses that go to their customers: cleaners, detailers, septic crews. Those sites have to answer two questions first. Do you come out here, and what does it cost? This kit is made for that, so its first map pages are a service area with travel fees and a crew's day in driving order, both in Abbotsford.

## What's inside

- **A small kit.** `MapView`, `Pin`, `MapCard`, `MapTools`, `Path`, `Arcs`, `Shapes`, `Dots`, `Clusters` and `MapLegend`.
- **Two basemaps of our own,** in light and dark, on free [OpenFreeMap](https://openfreemap.org) tiles. They are not for navigation.
- **Ten finished pages,** from a service-area checker to live earthquakes. Each installs with one command.
- **Docs for agents.** Every page is also Markdown, and there is a skill: `npx skills add ravs551/mundhmaps`.

## Work on it

```bash
npm install
npm run dev
```

[AGENTS.md](AGENTS.md) explains how the project fits together.

## Credits

Made by [Rav Mundh](https://github.com/ravs551) in Abbotsford, British Columbia, with help from [Claude](https://claude.com/claude-code).

Map data is from OpenStreetMap contributors. Country borders are from Natural Earth, earthquakes from the US Geological Survey, and trail heights from NASA's SRTM.

[MIT License](LICENSE)
