# Map

The map everything else goes inside.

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

`MapView` fills the box around it. Everything you put inside it, such as pins and paths, is drawn on the map; ordinary elements sit on top.

Options you don't see below go straight to [MapLibre](https://maplibre.org/maplibre-gl-js/docs/API/type-aliases/MapOptions/): `center`, `zoom`, `bounds`, `minZoom`, `scrollZoom` and the rest. MapLibre reads those once, when the map starts. To move the map later, see [Moving the camera](/docs/camera).

## Globe

```tsx
import { MapView } from "@/components/ui/map";

export default function GlobeDemo() {
  return <MapView globe basemap="quiet" center={[-100, 35]} zoom={1.2} />;
}
```

Add `globe` to show the world as a sphere. You can switch it at any time.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `ref` | `Ref<EngineMap>` |  | The MapLibre map, once it has loaded. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |
| `basemap` | `BasemapName \| "none" \| { light: Style; dark: Style }` | `"coastal"` | What to draw under your data. `none` leaves the canvas empty. |
| `globe` | `boolean` | `false` | Show the world as a globe instead of a flat map. |
| `scheme` | `Scheme` |  | Fix the theme. By default it follows the page. |
| `camera` | `Partial<Camera>` |  | Drive the camera yourself, together with `onCameraChange`. |
| `onCameraChange` | `(camera: Camera) => void` |  |  |
| `busy` | `boolean` | `false` | Keep the loading dots on while your own data loads. |
| `fallback` | `ReactNode` |  | Shown when the map can't start, for example in a browser without WebGL. A short message if you leave it out. |

## useMapView

A hook for components inside the map. It returns:

- `map`: the MapLibre map.
- `ready`: whether layers can be added now. It turns false for a moment when the theme changes, because a new style removes every layer.
- `scheme`: `light` or `dark`.
- `globe`: whether the map is a globe.
- `engine`: the MapLibre library, already loaded.
