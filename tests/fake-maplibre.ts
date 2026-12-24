import { vi } from "vitest";

export const setWorkerUrl = vi.fn();

type Handler = (event?: unknown) => void;

export class FakeSource {
  setData = vi.fn();
  setClusterOptions = vi.fn();
  getClusterExpansionZoom = vi.fn(async () => 9);
  constructor(public spec: Record<string, unknown>) {}
}

/** Records what the components ask MapLibre to do. Nothing is drawn. */
export class FakeMap {
  static instances: FakeMap[] = [];
  static basemapLayers: Record<string, unknown>[] = [];
  static withoutWebGL = false;
  painter = FakeMap.withoutWebGL ? undefined : {};
  canvas = document.createElement("canvas");
  sources = new Map<string, FakeSource>();
  layers: { id: string; paint?: Record<string, unknown> }[] = [];
  handlers: { type: string; layer?: string; handler: Handler }[] = [];
  setPaintProperty = vi.fn();
  setLayoutProperty = vi.fn();
  setFeatureState = vi.fn();
  flyTo = vi.fn();
  easeTo = vi.fn();
  remove = vi.fn();
  setStyle = vi.fn();
  setProjection = vi.fn();
  zoomIn = vi.fn();
  zoomOut = vi.fn();
  jumpTo = vi.fn();

  constructor(public options: { container: HTMLElement }) {
    FakeMap.instances.push(this);
    queueMicrotask(() => {
      this.fire("style.load");
      this.fire("load");
    });
  }

  on(type: string, a: string | Handler, b?: Handler) {
    this.handlers.push(
      typeof a === "string"
        ? { type, layer: a, handler: b! }
        : { type, handler: a },
    );
    return this;
  }
  off(type: string, a: string | Handler, b?: Handler) {
    const handler = typeof a === "string" ? b : a;
    this.handlers = this.handlers.filter(
      (entry) => entry.type !== type || entry.handler !== handler,
    );
    return this;
  }
  fire(type: string, event?: unknown, layerPrefix?: string) {
    for (const entry of [...this.handlers]) {
      if (entry.type !== type) continue;
      if (layerPrefix && !entry.layer?.startsWith(layerPrefix)) continue;
      entry.handler(event);
    }
  }

  addSource(id: string, spec: Record<string, unknown>) {
    this.sources.set(id, new FakeSource(spec));
  }
  getSource(id: string) {
    return this.sources.get(id);
  }
  removeSource(id: string) {
    this.sources.delete(id);
  }
  // Like MapLibre: an unknown `before` means the layer isn't added.
  addLayer(layer: { id: string }, before?: string) {
    const index = before
      ? this.layers.findIndex((entry) => entry.id === before)
      : this.layers.length;
    if (index >= 0) this.layers.splice(index, 0, layer);
  }
  getLayer(id: string) {
    return this.layers.find((entry) => entry.id === id);
  }
  moveLayer(id: string, before?: string) {
    const layer = this.getLayer(id)!;
    this.removeLayer(id);
    this.addLayer(layer, before);
    this.fire("styledata");
  }
  removeLayer(id: string) {
    this.layers = this.layers.filter((entry) => entry.id !== id);
  }
  getStyle() {
    return { layers: [...FakeMap.basemapLayers, ...this.layers] };
  }
  getLayersOrder() {
    return this.layers.map((entry) => entry.id);
  }
  queryRenderedFeatures() {
    return [
      {
        properties: { cluster_id: 7, point_count: 3 },
        geometry: { type: "Point", coordinates: [1, 2] },
      },
    ];
  }
  getCanvas() {
    return this.canvas;
  }
  getContainer() {
    return this.options.container;
  }
  getCenter() {
    return { lng: 0, lat: 0 };
  }
  getZoom() {
    return 1;
  }
  getBearing() {
    return 0;
  }
  getPitch() {
    return 0;
  }
  isMoving() {
    return false;
  }

  onlySource() {
    const [source] = this.sources.values();
    return source;
  }
}

export class FakeMarker {
  static instances: FakeMarker[] = [];
  element: HTMLElement;
  lngLat = { lng: 0, lat: 0 };
  constructor(options: { element: HTMLElement }) {
    this.element = options.element;
    FakeMarker.instances.push(this);
  }
  setLngLat([lng, lat]: [number, number]) {
    this.lngLat = { lng, lat };
    return this;
  }
  getLngLat() {
    return this.lngLat;
  }
  getElement() {
    return this.element;
  }
  addTo(map: FakeMap) {
    map.getContainer().append(this.element);
    return this;
  }
  remove() {
    this.element.remove();
  }
  setPopup = vi.fn();
  setDraggable = vi.fn();
  handlers: { type: string; handler: Handler }[] = [];
  on(type: string, handler: Handler) {
    this.handlers.push({ type, handler });
    return this;
  }
  off(type: string, handler: Handler) {
    this.handlers = this.handlers.filter(
      (entry) => entry.type !== type || entry.handler !== handler,
    );
    return this;
  }
  fire(type: string) {
    for (const entry of this.handlers) {
      if (entry.type === type) entry.handler();
    }
  }
  isDraggable() {
    return false;
  }
  getOffset() {
    return { x: 0, y: 0 };
  }
  getRotation() {
    return 0;
  }
  getRotationAlignment() {
    return "auto";
  }
  getPitchAlignment() {
    return "auto";
  }
}

export class FakePopup {
  static instances: FakePopup[] = [];
  open = false;
  content?: HTMLElement;
  closers: Handler[] = [];
  setLngLat = vi.fn(() => this);
  setOffset = vi.fn(() => this);
  constructor() {
    FakePopup.instances.push(this);
  }
  setDOMContent(content: HTMLElement) {
    this.content = content;
    return this;
  }
  addTo(map: FakeMap) {
    this.open = true;
    map.getContainer().append(this.content!);
    return this;
  }
  remove() {
    if (!this.open) return this;
    this.open = false;
    this.content?.remove();
    this.closers.forEach((close) => close());
    return this;
  }
  on(_type: string, handler: Handler) {
    this.closers.push(handler);
    return this;
  }
  off(_type: string, handler: Handler) {
    this.closers = this.closers.filter((entry) => entry !== handler);
    return this;
  }
}
