# Pins

Mark a place, and say something about it.

```demo
pins
```

A `Pin` without children is a dot. With children, it looks like whatever you put in.

- `hint` shows when someone points at the pin or reaches it with the keyboard.
- `caption` is always visible.
- `card` opens when the pin is pressed. See [Cards](/docs/cards).

> Give every pin that shows no text a `label`. Screen readers read it out.

## Moving pins

```demo
pin-drag
```

A pin can be dragged as soon as you pass `onDrag` or `onMove`. `onDrag` runs all the way, `onMove` once, at the end. Put the new place in state, or the pin goes back on the next render.

## Props

```props
Pin
```
