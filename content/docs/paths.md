# Paths

Lines through places: a drive, a delivery, a trail.

```demo
path
```

`Path` draws a line through `points`. A `PathPin` inside it is a [pin](/docs/pins) that finds its own place: at the `start`, the `end`, or part of the way, such as `0.5` for the middle.

## Progress

```demo
path-progress
```

Set `progress` from 0 to 1 and the covered part is drawn again on top, in the look you give `done`. A `PathPin` with `stop="progress"` travels along.

## Following real roads

The kit draws lines but doesn't find routes. Any routing service will do. This asks the public [OSRM](https://project-osrm.org) server, which is fine for trying things out but not for a busy site:

```tsx
const stops = "-122.30,49.05;-123.12,49.28";
const answer = await fetch(
  `https://router.project-osrm.org/route/v1/driving/${stops}?overview=full&geometries=geojson`,
);
const { routes } = await answer.json();
const points = routes[0].geometry.coordinates;
```

## Several paths

Each `Path` is separate. Pass `raised` to the chosen one to bring it to the front, and `onSelect` to choose by pressing the line.

## Props

```props
Path
```

`Path` also takes the stroke settings, and so does `done`:

- `color`: any CSS color.
- `width`: in pixels.
- `opacity`: 0 to 1.
- `dash`: lengths of dash and gap, such as `[2, 1]`.

### PathPin

```props
PathPin
```

Everything a `Pin` takes works here too, apart from `at`.
