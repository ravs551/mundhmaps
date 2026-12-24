# Shapes

Countries, zones and service areas, from GeoJSON.

```demo
shapes
```

Pass GeoJSON, or the address of a file. Shapes get a quiet fill and a thin outline that suit the theme, and you change them with [MapLibre paint](https://maplibre.org/maplibre-style-spec/layers/#fill).

Hover effects need `idKey`: the name of a property that is different for every shape.

## Coloring by value

Read a property in the paint. This shades by population, in steps:

```tsx
<Shapes
  data={countries}
  fill={{
    "fill-color": [
      "step",
      ["get", "population"],
      "#dcebf2",
      10_000_000,
      "#7fb7d1",
      100_000_000,
      "#23658a",
    ],
  }}
/>
```

The [World income](/pages/world-income) page does this with a legend.

> Use real color values here. The map is drawn outside the page, so it can't see CSS classes or variables such as `var(--primary)`.

## Props

```props
Shapes
```
