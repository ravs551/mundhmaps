import type {
  ExpressionSpecification,
  LayerSpecification,
  StyleSpecification,
} from "maplibre-gl";

export type Scheme = "light" | "dark";
export type BasemapName = "coastal" | "quiet";

interface Palette {
  land: string;
  park: string;
  town: string;
  sea: string;
  shallows: string;
  shore: string;
  road: string;
  border: string;
  label: string;
  seaLabel: string;
}

const palettes: Record<BasemapName, Record<Scheme, Palette>> = {
  coastal: {
    light: {
      land: "#fafcfb",
      park: "#e4f1e8",
      town: "#eef3f6",
      sea: "#d9ecf5",
      shallows: "#bcdcea",
      shore: "#7fa9bf",
      road: "#c5d3dc",
      border: "#c2187f",
      label: "#29445e",
      seaLabel: "#2f6683",
    },
    dark: {
      land: "#1d3045",
      park: "#1d3843",
      town: "#253b52",
      sea: "#0e1d2f",
      shallows: "#17405c",
      shore: "#5c829b",
      road: "#4a6680",
      border: "#ff9acb",
      label: "#dce9f2",
      seaLabel: "#7fb6d3",
    },
  },
  quiet: {
    light: {
      land: "#f7f8f9",
      park: "#eff3f1",
      town: "#f1f3f4",
      sea: "#dde4e9",
      shallows: "#dde4e9",
      shore: "#c4ced5",
      road: "#d5dade",
      border: "#8d979f",
      label: "#4a555e",
      seaLabel: "#5d717e",
    },
    dark: {
      land: "#14181b",
      park: "#181d1c",
      town: "#1a1f23",
      sea: "#202a32",
      shallows: "#202a32",
      shore: "#30404b",
      road: "#353c42",
      border: "#7d8790",
      label: "#b9c2ca",
      seaLabel: "#7f96a5",
    },
  },
};

const tiles = "https://tiles.openfreemap.org";
const name: ExpressionSpecification = [
  "coalesce",
  ["get", "name:latin"],
  ["get", "name"],
];
const isSea: ExpressionSpecification = ["==", ["get", "class"], "ocean"];

const ofClass = (...classes: string[]): ExpressionSpecification => [
  "in",
  ["get", "class"],
  ["literal", classes],
];

/** Grows a value with the zoom level: `byZoom([6, 1], [14, 4])`. */
const byZoom = (...stops: [zoom: number, value: number][]) =>
  ["interpolate", ["linear"], ["zoom"], ...stops.flat()] as never;

const area = (id: string, from: string, color: unknown, rest: object = {}) =>
  layer("fill", id, from, { "fill-color": color }, rest);

const line = (
  id: string,
  from: string,
  color: string,
  width: unknown,
  { paint, ...rest }: { paint?: object; [key: string]: unknown } = {},
) =>
  layer(
    "line",
    id,
    from,
    { "line-color": color, "line-width": width, ...paint },
    rest,
  );

function layer(
  type: string,
  id: string,
  from: string,
  paint: object,
  rest: object,
) {
  const shared = { id, type, source: "world", "source-layer": from, paint };
  return { ...shared, ...rest } as LayerSpecification;
}

function drawBasemap(look: BasemapName, scheme: Scheme): StyleSpecification {
  const c = palettes[look][scheme];

  const label = (
    id: string,
    from: string,
    [font, size]: [font: string, size: unknown],
    { layout, ...rest }: { layout?: object; [key: string]: unknown },
    [color, halo] = [c.label, c.land],
  ) =>
    layer(
      "symbol",
      id,
      from,
      { "text-color": color, "text-halo-color": halo, "text-halo-width": 1.4 },
      {
        ...rest,
        layout: {
          "text-field": name,
          "text-font": [`Noto Sans ${font}`],
          "text-size": size,
          "text-max-width": 7,
          ...layout,
        },
      },
    );

  return {
    version: 8,
    name: `Mundh Maps ${look} ${scheme}`,
    glyphs: `${tiles}/fonts/{fontstack}/{range}.pbf`,
    sources: { world: { type: "vector", url: `${tiles}/planet` } },
    layers: [
      { id: "land", type: "background", paint: { "background-color": c.land } },
      area("park", "landcover", c.park, { filter: ofClass("wood", "grass") }),
      area("town", "landuse", c.town, { filter: ofClass("residential") }),
      area("sea", "water", ["case", isSea, c.sea, c.shallows]),
      line("shallows", "water", c.shallows, byZoom([5, 3], [9, 9]), {
        filter: isSea,
        layout: { "line-join": "round" },
        paint: { "line-offset": byZoom([5, 1.5], [9, 4.5]) },
      }),
      line("river", "waterway", c.shallows, 1, { minzoom: 8 }),
      line("shore", "water", c.shore, 0.7),
      line("street", "transportation", c.road, byZoom([11, 0.4], [16, 4]), {
        minzoom: 11,
        filter: ofClass("secondary", "tertiary", "minor", "service"),
        paint: { "line-opacity": 0.6 },
      }),
      line("highway", "transportation", c.road, byZoom([6, 0.6], [14, 4]), {
        filter: ofClass("motorway", "trunk", "primary"),
      }),
      line("rail", "transportation", c.shore, 1, {
        minzoom: 12,
        filter: ofClass("rail"),
        paint: { "line-opacity": 0.5, "line-dasharray": [4, 2] },
      }),
      area("building", "building", c.town, {
        minzoom: 14,
        paint: { "fill-color": c.road, "fill-opacity": 0.3 },
      }),
      line("border", "boundary", c.border, 1.2, {
        filter: ["==", ["get", "admin_level"], 2],
        paint: { "line-dasharray": [6, 2, 1, 2] },
      }),
      label("street-name", "transportation_name", ["Regular", 11], {
        minzoom: 13,
        filter: ["!", ofClass("ferry")],
        layout: { "symbol-placement": "line" },
      }),
      label(
        "sea-name",
        "water_name",
        ["Italic", 13],
        { layout: { "text-letter-spacing": 0.08 } },
        [c.seaLabel, c.sea],
      ),
      label("town-name", "place", ["Regular", 11], {
        minzoom: 8,
        filter: ofClass("town", "village"),
      }),
      label("city-name", "place", ["Bold", byZoom([4, 11], [10, 15])], {
        filter: ofClass("city"),
        layout: {
          "text-variable-anchor": ["left", "right", "top", "bottom"],
          "text-radial-offset": 0.8,
          "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
        },
      }),
      label("country-name", "place", ["Bold", 13], {
        maxzoom: 6,
        filter: ofClass("country"),
      }),
    ],
  };
}

const bothSchemes = (look: BasemapName) => ({
  light: drawBasemap(look, "light"),
  dark: drawBasemap(look, "dark"),
});

/** Our own styles, on free OpenFreeMap tiles. Not for navigation. */
export const basemaps = {
  coastal: bothSchemes("coastal"),
  quiet: bothSchemes("quiet"),
};

const empty = (color: string): StyleSpecification => ({
  version: 8,
  sources: {},
  layers: [
    { id: "land", type: "background", paint: { "background-color": color } },
  ],
});

/** Nothing but your own layers. A globe gets a faint tint, to show its edge. */
export const emptyStyles = {
  flat: empty("rgba(0, 0, 0, 0)"),
  globe: {
    ...empty("rgba(110, 170, 200, 0.2)"),
    projection: { type: "globe" },
  },
} satisfies Record<string, StyleSpecification>;
