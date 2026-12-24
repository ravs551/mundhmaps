# Cards

A box of anything, tied to a place.

```demo
cards
```

There are two ways to show a card.

- **On a pin**, with `card`. It opens and closes when the pin is pressed.
- **On its own**, with `MapCard`. It is open for as long as you render it, so your state decides.

`MapCard` calls `onClose` when someone closes it. Clicking the map closes a card too; pass `options={{ closeOnClick: false }}` to keep it open.

## Card settings on a pin

Pass an object to set more than the content:

```tsx
<Pin
  at={[-123.1, 49.26]}
  label="Bakery"
  card={{ children: <Menu />, closable: true, className: "w-72" }}
/>
```

## Props

```props
MapCard
```

It also takes `children`, `className` and `closable`, which adds a close button.
