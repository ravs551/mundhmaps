# Basemaps

Choose what sits under your data.

```demo
basemaps
```

- `coastal` is the default: blue water, pale land and clear street names. Use it when people need to find a place.
- `quiet` is the same map in gray. Use it under a lot of data.
- `none` is empty. Use it when your data is the map, such as shaded countries.

Both maps are our own styles. They follow light and dark mode.

> Don't use them for navigation. They have no depths, hazards or guarantees.

## Your own style

Pass a light and a dark style, as an address or an object. Any [MapLibre style](https://maplibre.org/maplibre-style-spec/) works:

```tsx
<MapView
  basemap={{
    light: "https://tiles.openfreemap.org/styles/positron",
    dark: "https://tiles.openfreemap.org/styles/dark",
  }}
/>
```

Keep an object outside your component, or it is compared again on every render.

## Drawing under the labels

Layers take `below`: the name of a layer they should stay under. In our own basemaps, `street-name` is the lowest label, so this keeps every name readable:

```tsx
<Shapes data={zones} below="street-name" />
```
