# Clusters

Thousands of points, grouped until you zoom in.

```tsx
import { Clusters, MapView } from "@/components/ui/map";

// 5,900 earthquakes, from MapLibre's own examples.
const quakes =
  "https://maplibre.org/maplibre-gl-js/docs/assets/earthquakes.geojson";

export default function ClustersDemo() {
  return (
    <MapView basemap="quiet" center={[-120, 45]} zoom={1.8}>
      <Clusters data={quakes} />
    </MapView>
  );
}
```

Use this from about a hundred points up. A [pin](/docs/pins) is an element on the page, and hundreds of those make a map slow. Clusters are drawn by the map engine.

Pressing a group zooms in until it splits. Pass `onSelectCluster` to do something else.

## Looks by size

`steps` sets the color and radius from a number of points upwards. The first step should start at 0.

```tsx
<Clusters
  data={points}
  steps={[
    { from: 0, color: "#4d9dc0", radius: 16 },
    { from: 50, color: "#173049", radius: 28 },
  ]}
/>
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `data` (required) | `GeoJSON.FeatureCollection<GeoJSON.Point, P> \| string` |  | Points as GeoJSON, or a URL to load them from. |
| `id` | `string` |  |  |
| `reach` | `number` | `50` | Points closer than this many pixels are grouped. |
| `maxZoom` | `number` | `14` | Past this zoom every point stands alone. |
| `steps` | `ClusterStep[]` |  | Looks by size, smallest first. |
| `pointColor` | `string` |  |  |
| `onSelectPoint` | `(properties: P, at: LngLat) => void` |  |  |
| `onSelectCluster` | `(count: number, at: LngLat) => void` |  | Replaces the default, which zooms in until the group splits. |
