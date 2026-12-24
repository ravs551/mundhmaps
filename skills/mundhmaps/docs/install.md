# Install

One command, then your first map.

You need a React 19 app with [Tailwind CSS](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com/docs/installation) set up.

## Add the kit

```bash
npx shadcn@latest add https://mundhmaps.pages.dev/r/map.json
```

The files land in `components/ui/map`. MapLibre and the icons are added to your `package.json`.

## Show a map

A map fills the box around it, so give that box a height.

```tsx
import { MapView, Pin } from "@/components/ui/map";

export function Office() {
  return (
    <div className="h-96">
      <MapView center={[-122.3045, 49.0504]} zoom={11}>
        <Pin at={[-122.3045, 49.0504]} label="Our office" />
      </MapView>
    </div>
  );
}
```

> Coordinates are always longitude first, then latitude. If your pin is in the wrong ocean, they are the wrong way round.

## If the map stays empty

- **Nothing shows at all.** The box around the map has no height. Add a class such as `h-96`.
- **Only the pins show.** Your site's security policy may block the map's worker or tiles. See [Hosting](/docs/hosting).
- **An error about WebGL.** The browser can't draw 3D graphics. Put an error boundary around the map to show something else.
