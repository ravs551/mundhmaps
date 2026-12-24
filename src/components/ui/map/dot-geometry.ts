const toRadians = Math.PI / 180;
const sides = 16;

type Ring = GeoJSON.Position[];

export interface DotGrid {
  /** Degrees between dots. */
  gap: number;
  /** Dot width as a share of the gap. */
  size: number;
  globe: boolean;
}

/** Swaps every polygon for the grid dots inside it. */
export function dotted<P extends GeoJSON.GeoJsonProperties>(
  { features }: GeoJSON.FeatureCollection<GeoJSON.Geometry, P>,
  grid: DotGrid,
): GeoJSON.FeatureCollection<GeoJSON.MultiPolygon, P> {
  return {
    type: "FeatureCollection",
    features: features.map((feature) => ({
      ...feature,
      geometry: {
        type: "MultiPolygon",
        coordinates: dotsInside(ringsOf(feature.geometry), grid),
      },
    })),
  };
}

function ringsOf(geometry: GeoJSON.Geometry | null): Ring[] {
  if (geometry?.type === "Polygon") return geometry.coordinates;
  if (geometry?.type === "MultiPolygon") return geometry.coordinates.flat();
  return [];
}

function dotsInside(rings: Ring[], { gap, size, globe }: DotGrid) {
  if (!(gap > 0)) return [];
  const { toHeight, toLatitude, limit } = globe ? sphere : mercator;
  const radius = (gap * size) / 2;
  const lastRow = Math.floor((limit - radius) / gap);

  // Where each row's straight line crosses the outlines.
  const crossings = new Map<number, number[]>();
  for (const ring of rings) {
    for (let i = 1; i < ring.length; i++) {
      const [low, high] =
        ring[i - 1][1] < ring[i][1]
          ? [ring[i - 1], ring[i]]
          : [ring[i], ring[i - 1]];
      const first = Math.max(-lastRow, Math.ceil(toHeight(low[1]) / gap));
      for (let row = first; row <= lastRow; row++) {
        const latitude = toLatitude(row * gap);
        if (latitude >= high[1]) break;
        const t = (latitude - low[1]) / (high[1] - low[1]);
        const longitude = low[0] + (high[0] - low[0]) * t;
        const found = crossings.get(row);
        if (found) found.push(longitude);
        else crossings.set(row, [longitude]);
      }
    }
  }

  const dots: Ring[][] = [];
  for (const [row, found] of [...crossings].sort(([a], [b]) => a - b)) {
    const height = row * gap;
    // Meridians close in towards the poles, so space dots wider there. An odd
    // count per row keeps the spacing even across the date line.
    const widen = globe ? 1 / Math.cos(height * toRadians) : 1;
    const step = globe ? 360 / (Math.floor(180 / (gap * widen)) * 2 + 1) : gap;
    found.sort((a, b) => a - b);
    // Crossings pair up: in, out, in, out.
    for (let i = 0; i + 1 < found.length; i += 2) {
      for (let n = Math.ceil(found[i] / step); n * step < found[i + 1]; n++) {
        dots.push([
          circle.map(([x, y]) => [
            n * step + x * radius * widen,
            toLatitude(height + y * radius),
          ]),
        ]);
      }
    }
  }
  return dots;
}

// Polygons rather than circle layers, which shrink near a globe's poles.
const circle = Array.from({ length: sides + 1 }, (_, i) => {
  const angle = ((i % sides) / sides) * 2 * Math.PI;
  return [Math.cos(angle), Math.sin(angle)];
});

// Rows are evenly spaced in "height": degrees on a globe, and map units on a
// flat map. MapLibre smears anything past 85 degrees into the poles.
const sphere = {
  limit: 85,
  toHeight: (latitude: number) => latitude,
  toLatitude: (height: number) => height,
};
const mercator = {
  limit: 180,
  toHeight: (latitude: number) =>
    Math.asinh(Math.tan(latitude * toRadians)) / toRadians,
  toLatitude: (height: number) =>
    Math.atan(Math.sinh(height * toRadians)) / toRadians,
};
