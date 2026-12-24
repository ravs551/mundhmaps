# Clusters

Thousands of points, grouped until you zoom in.

```demo
clusters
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

```props
Clusters
```
