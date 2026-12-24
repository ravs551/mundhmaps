import type {
  GeoJSONSource,
  GeoJSONSourceSpecification,
  LayerSpecification,
  Map as Engine,
} from "maplibre-gl";

type Bag = Record<string, unknown>;

export type StackLayer = LayerSpecification extends infer L
  ? L extends { source: string }
    ? Omit<L, "source">
    : never
  : never;

export interface StackSpec {
  data: GeoJSONSourceSpecification["data"];
  /** Source settings that are fixed once the source exists. */
  source?: Omit<GeoJSONSourceSpecification, "type" | "data">;
  cluster?: { radius: number; maxZoom: number };
  /** Bottom to top. */
  layers: StackLayer[];
  /** Keep the whole stack below this layer, if the basemap has it. */
  below?: string;
}

/**
 * One GeoJSON source and the layers that draw it. `apply` compares the spec
 * with what is on the map and sends only the differences, so callers can
 * describe the result they want on every render.
 */
export class LayerStack {
  private shown?: StackSpec;

  constructor(
    private map: Engine,
    readonly id: string,
  ) {}

  apply(next: StackSpec) {
    const { map, id, shown } = this;
    if (!shown) {
      map.addSource(id, {
        type: "geojson",
        data: next.data,
        ...next.source,
        ...(next.cluster && clusterOptions(next.cluster)),
      });
    } else {
      const source = map.getSource<GeoJSONSource>(id);
      if (next.cluster && !same(shown.cluster, next.cluster)) {
        source?.setClusterOptions(clusterOptions(next.cluster));
      }
      if (shown.data !== next.data) source?.setData(next.data);
    }

    const wanted = new Set(next.layers.map((layer) => layer.id));
    for (const layer of shown?.layers ?? []) {
      if (!wanted.has(layer.id)) map.removeLayer(layer.id);
    }

    // Top to bottom, so each new layer can slot in under the one above it.
    let above = this.ceiling(next.below);
    for (const layer of [...next.layers].reverse()) {
      const old = shown?.layers.find((entry) => entry.id === layer.id);
      if (old) this.restyle(old, layer);
      else map.addLayer({ ...layer, source: id } as LayerSpecification, above);
      above = layer.id;
    }
    this.shown = next;
  }

  /** Moves the stack over everything else that shares its ceiling. */
  raise() {
    const { map, shown } = this;
    if (!shown) return;
    const ids = shown.layers.map((layer) => layer.id);
    const ceiling = this.ceiling(shown.below);
    const order = map.getLayersOrder();
    const end = ceiling ? order.indexOf(ceiling) : order.length;
    if (same(order.slice(Math.max(0, end - ids.length), end), ids)) return;
    for (const id of ids) map.moveLayer(id, ceiling);
  }

  destroy() {
    const { map, id, shown } = this;
    this.shown = undefined;
    try {
      for (const layer of shown?.layers ?? []) {
        if (map.getLayer(layer.id)) map.removeLayer(layer.id);
      }
      if (map.getSource(id)) map.removeSource(id);
    } catch {
      // The map or its style is already gone, and the layers with it.
    }
  }

  // MapLibre drops a layer whose `before` is missing, so check first.
  private ceiling(below?: string) {
    return below && this.map.getLayer(below) ? below : undefined;
  }

  private restyle(old: StackLayer, next: StackLayer) {
    const { map } = this;
    for (const [key, value] of changes(old.paint, next.paint)) {
      map.setPaintProperty(next.id, key as never, value as never);
    }
    for (const [key, value] of changes(old.layout, next.layout)) {
      map.setLayoutProperty(next.id, key as never, value as never);
    }
  }
}

function clusterOptions({
  radius,
  maxZoom,
}: NonNullable<StackSpec["cluster"]>) {
  return { cluster: true, clusterRadius: radius, clusterMaxZoom: maxZoom };
}

/** Changed keys with their new value; `undefined` puts back the default. */
function changes(old: object = {}, next: object = {}): [string, unknown][] {
  const [a, b] = [old as Bag, next as Bag];
  return [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .filter((key) => !same(a[key], b[key]))
    .map((key) => [key, b[key]]);
}

// Style expressions are plain arrays, often written inline.
function same(a: unknown, b: unknown) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object") return false;
  return JSON.stringify(a) === JSON.stringify(b);
}
