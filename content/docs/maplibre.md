# Using MapLibre directly

Add anything the kit has no part for.

```demo
custom-layer
```

`useMapView` gives you the map itself. Wait for `ready` before you add layers, and take them away again in the cleanup. When the theme changes `ready` goes off and on, so your layer comes back on the new style.

Our basemaps name their tile source `world`. It follows the [OpenMapTiles](https://openmaptiles.org/schema/) layout, so buildings, parks and roads are there to use.

## Listening to the map

```tsx
function ClickLogger() {
  const { map } = useMapView();
  useEffect(() => {
    const log = (event: MapMouseEvent) => console.log(event.lngLat);
    map.on("click", log);
    return () => void map.off("click", log);
  }, [map]);
  return null;
}
```
