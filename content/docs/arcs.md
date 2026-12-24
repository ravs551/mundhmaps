# Arcs

Curved lines between two places.

```demo
arcs
```

Each arc needs an `id`, a `from` and a `to`. They take the short way round the world, so Vancouver to Tokyo crosses the Pacific.

`onHover` and `onSelect` give you back your own object, with any extra fields you put on it.

## Styling by value

Extra fields can also drive the look. `line` takes [MapLibre line paint](https://maplibre.org/maplibre-style-spec/layers/#line), and `["get", "tons"]` reads the field `tons`:

```tsx
<Arcs
  arcs={shipments}
  line={{
    "line-width": ["interpolate", ["linear"], ["get", "tons"], 0, 1, 500, 8],
  }}
/>
```

## Props

```props
Arcs
```
