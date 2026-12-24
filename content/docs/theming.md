# Theming

Make the map look like the rest of your app.

## What follows your theme

Cards, hints, tools and the legend are ordinary elements that use your shadcn colors: `background`, `popover`, `border`, `primary` and so on. Change those and the map changes with them. Every one also takes a `className`.

## Light and dark

The map follows the page: a `light` or `dark` class or `data-theme` on `<html>`, which is what `next-themes` sets. Without either it follows the device. To fix it, pass `scheme="light"`.

## Colors on the map

Paths, arcs, shapes, dots and clusters are drawn by the map engine, which can't read CSS. Give them real colors, and use `scheme` when light and dark should differ:

```tsx
function Zones() {
  const { scheme } = useMapView();
  const color = scheme === "dark" ? "#ff9acb" : "#b0156f";
  return <Shapes data={zones} fill={{ "fill-color": color }} />;
}
```

## Changing the basemap

The colors are at the top of `components/ui/map/basemap.ts`, ten for each look. It is your file: edit them.
