# Dots

Countries drawn as a grid of dots, flat or on a globe.

```demo
dots
```

`Dots` fills shapes with evenly spaced dots. It works on a flat map and on a globe, where rows close up towards the poles so the spacing looks even.

It needs the shapes themselves, not an address. `useGeoJSON` loads them and returns `data`, or `error` if that fails.

Every dot keeps the properties of its shape, so you can color one country, as here.

> A smaller `gap` means many more dots. Halving it makes four times as many.

## Props

```props
Dots
```
