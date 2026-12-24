# Map

The map everything else goes inside.

```demo
map
```

`MapView` fills the box around it. Everything you put inside it, such as pins and paths, is drawn on the map; ordinary elements sit on top.

Options you don't see below go straight to [MapLibre](https://maplibre.org/maplibre-gl-js/docs/API/type-aliases/MapOptions/): `center`, `zoom`, `bounds`, `minZoom`, `scrollZoom` and the rest. MapLibre reads those once, when the map starts. To move the map later, see [Moving the camera](/docs/camera).

## Globe

```demo
globe
```

Add `globe` to show the world as a sphere. You can switch it at any time.

## Props

```props
MapView
```

## useMapView

A hook for components inside the map. It returns:

- `map`: the MapLibre map.
- `ready`: whether layers can be added now. It turns false for a moment when the theme changes, because a new style removes every layer.
- `scheme`: `light` or `dark`.
- `globe`: whether the map is a globe.
- `engine`: the MapLibre library, already loaded.
