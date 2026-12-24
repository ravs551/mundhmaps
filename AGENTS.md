# Working on Mundh Maps

Map components for React, installed as source with the shadcn CLI, and the site that documents them. Made by Rav Mundh.

## Where things are

| Path | What it is |
| --- | --- |
| `src/components/ui/map/` | The kit. Lands in the same place in someone's app, so it may import only npm packages, its own files and `@/lib/utils` |
| `src/components/ui/*.tsx` | Standard shadcn/ui components. Don't restyle them here |
| `src/showcase/<slug>/` | The map pages. `page.tsx` and `data.ts` are what people install |
| `src/demos/` | The live maps in the docs, one per file |
| `content/docs/` | The docs, in Markdown |
| `src/site/` | The site's own parts: `chrome`, `docs`, `code`, `home` |
| `src/app/` | Routes. Keep them thin |
| `scripts/generate.ts` | Writes the registry, the Markdown docs, `llms.txt` and `skills/`, and copies the map worker |
| `scripts/csp.ts` | After a build, allows each page only its own inline scripts |

## Commands

```bash
npm run dev        # generate, then the dev server
npm run build      # generate, then a static site in out/
npm run preview    # serve out/ on port 3000
npm run generate   # only the generated files
npm run shots      # pictures of the map pages, from a served site
npm run lint
npm run typecheck
npm test
npm run test:site  # the built site in a real browser: `npm run build` first
```

## How the kit works

- `LayerStack` owns one source and its layers. Components describe what they want on every render, and it sends MapLibre only what changed. A new layer component should be a call to `useLayers`, plus `useLayerPointer` if it reacts to the mouse.
- `ready` from `useMapView` is true only while the current style is loaded. A theme change turns it off, which takes every stack down before the style is swapped.
- Elements on the map (pins, cards, hints) are React portals into MapLibre markers and popups.

## Adding things

- **A prop:** write a comment on it in the `…Props` interface. The docs table is read from the source.
- **A docs page:** a file in `content/docs` that starts with a title and a one-line summary, and its name in `src/site/docs/library.ts`. A `demo` code block shows a file from `src/demos`; a `props` block shows a component's props.
- **A demo:** a file in `src/demos` and a line in its `index.ts`.
- **A map page:** a folder in `src/showcase`, an entry in its `index.ts` and `view.tsx`, then `npm run shots`.
- **A moved page:** a redirect in `public/_redirects`.
- **Data from another site:** its address in `connect-src` in `public/_headers`, or the browser blocks it.

## Design

Light and calm, like a printed sea chart: white pages, `water` blue for titles, `mint` for asides, `surface` for quiet areas, and raspberry `primary` for actions only. No yellow. Type is Overpass, extra bold for headings. The `chart-scale` strip goes under page titles and nowhere else. No entrance animations.

Write plainly. Say what a thing does, in short sentences.

## Publishing

The site is static and hosted on Cloudflare Pages. Pushing to GitHub doesn't publish it: that is a separate, manual step.
