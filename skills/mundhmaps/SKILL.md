---
name: mundhmaps
description: Build maps in React with Mundh Maps (MapView, Pin, Path, Arcs, Shapes, Dots, Clusters). Use when adding or changing a map, store locator, route, service area or globe in an app that uses shadcn/ui.
---

# Mundh Maps

Install: `npx shadcn@latest add https://mundhmaps.pages.dev/r/map.json`. The source lands in `components/ui/map`; import from `@/components/ui/map`.

## Rules

1. Coordinates are `[longitude, latitude]`, in that order.
2. The element around `MapView` needs a height.
3. Paths, arcs, shapes, dots and clusters need real color values. CSS classes and variables don't reach them.
4. Give a `Pin` without visible text a `label`.
5. Use `Clusters`, not pins, from about a hundred points.
6. Keep the attribution visible.
7. In your own layers, wait for `ready` from `useMapView()` and clean up after yourself.

## Read before you use a part

- [Start here](docs/index.md): What the map kit is, and what you can build with it.
- [Install](docs/install.md): One command, then your first map.
- [Use with an AI agent](docs/agents.md): Teach Claude Code, Cursor or another agent to use the kit.
- [Map](docs/map.md): The map everything else goes inside.
- [Pins](docs/pins.md): Mark a place, and say something about it.
- [Cards](docs/cards.md): A box of anything, tied to a place.
- [Tools](docs/tools.md): Buttons for zoom, compass, location and full screen.
- [Paths](docs/paths.md): Lines through places: a drive, a delivery, a trail.
- [Arcs](docs/arcs.md): Curved lines between two places.
- [Shapes](docs/shapes.md): Countries, zones and service areas, from GeoJSON.
- [Dots](docs/dots.md): Countries drawn as a grid of dots, flat or on a globe.
- [Clusters](docs/clusters.md): Thousands of points, grouped until you zoom in.
- [Legend](docs/legend.md): Say what the colors mean, and let people switch layers.
- [Basemaps](docs/basemaps.md): Choose what sits under your data.
- [Theming](docs/theming.md): Make the map look like the rest of your app.
- [Moving the camera](docs/camera.md): Move the map from your own code.
- [Using MapLibre directly](docs/maplibre.md): Add anything the kit has no part for.
- [Hosting](docs/hosting.md): Before you go live: credits, security rules and speed.

## Finished pages

Install with `npx shadcn@latest add https://mundhmaps.pages.dev/r/<name>.json`.

- `service-area`: Drop a pin on an address and see the travel fee.
- `crew-day`: One crew's jobs in driving order, ticked off as they go.
- `shop-finder`: Search shops, sorted by distance as the map moves.
- `ferry-crossings`: Boats moving along their routes, on a timetable.
- `trail-guide`: A hike with an elevation profile that moves you along it.
- `whale-sightings`: Hundreds of reports in clusters, by species and month.
- `quake-watch`: This week's earthquakes on a dotted globe, live.
- `flight-desk`: An airline's routes, drawn thicker where it flies more.
- `team-clock`: Who is at work around the world, now and in a few hours.
- `world-income`: Countries shaded by income per person.
