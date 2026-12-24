import { act, cleanup, render, screen } from "@testing-library/react";
import { StrictMode, type ComponentProps, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";

import {
  Arcs,
  Clusters,
  Dots,
  MapCard,
  MapTools,
  MapView,
  Path,
  PathPin,
  Pin,
  Shapes,
  setMapWorker,
  type LngLat,
} from "@/components/ui/map";
import { dotted } from "@/components/ui/map/dot-geometry";
import { measurePath } from "@/components/ui/map/path-geometry";
import { FakeMap, FakeMarker, FakePopup, setWorkerUrl } from "./fake-maplibre";

vi.mock("maplibre-gl", async () => {
  const fake = await import("./fake-maplibre");
  return {
    Map: fake.FakeMap,
    Marker: fake.FakeMarker,
    Popup: fake.FakePopup,
    getWorkerUrl: () => "worker.js",
    setWorkerUrl: fake.setWorkerUrl,
    GPUInitializationError: Error,
  };
});

beforeAll(() => {
  window.matchMedia = vi.fn(() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  })) as never;
});
beforeEach(() => {
  FakeMap.instances = [];
  FakeMap.basemapLayers = [];
  FakeMap.withoutWebGL = false;
  FakeMarker.instances = [];
  FakePopup.instances = [];
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.documentElement.className = "";
});

const settle = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

async function show(
  children: ReactNode,
  props: ComponentProps<typeof MapView> = {},
) {
  const view = render(<MapView {...props}>{children}</MapView>);
  await vi.waitFor(() => expect(FakeMap.instances).toHaveLength(1));
  await settle();
  return {
    map: FakeMap.instances[0],
    update: (next: ReactNode, nextProps = props) =>
      view.rerender(<MapView {...nextProps}>{next}</MapView>),
    unmount: view.unmount,
  };
}

const zone = (name: string): GeoJSON.FeatureCollection => ({
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [0, 0],
            [20, 0],
            [20, 20],
            [0, 20],
            [0, 0],
          ],
        ],
      },
    },
  ],
});
const harbours: GeoJSON.FeatureCollection<GeoJSON.Point> = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "Steveston" },
      geometry: { type: "Point", coordinates: [-123.2, 49.1] },
    },
  ],
};
const drive: LngLat[] = [
  [0, 0],
  [10, 0],
  [10, 10],
];
const pointer = (feature: object) => ({
  features: [feature],
  lngLat: { lng: 3, lat: 4 },
});
const ids = (map: FakeMap) => map.getLayersOrder();

const everyLayer = [
  ["Shapes", <Shapes key="x" data={zone("a")} />],
  ["Arcs", <Arcs key="x" arcs={[{ id: 1, from: [0, 0], to: [9, 9] }]} />],
  ["Dots", <Dots key="x" data={zone("a")} />],
  ["Clusters", <Clusters key="x" data={harbours} />],
  ["Path", <Path key="x" points={drive} progress={0.5} />],
] as const;

test.each(everyLayer)("%s: a repeat render touches nothing", async (_, el) => {
  const { map, update } = await show(el);
  expect(map.sources.size).toBe(1);
  expect(map.layers.length).toBeGreaterThan(0);
  update(el);
  expect(map.onlySource().setData).not.toHaveBeenCalled();
  expect(map.setPaintProperty).not.toHaveBeenCalled();
  expect(map.setLayoutProperty).not.toHaveBeenCalled();
});

test.each(everyLayer)("%s cleans up after itself", async (_, el) => {
  const { map, update } = await show(el);
  update(null);
  expect(map.sources.size).toBe(0);
  expect(map.layers).toEqual([]);
  expect(map.handlers.filter((entry) => entry.layer)).toEqual([]);
});

test("the worker can come from your own site", async () => {
  await show(null);
  expect(setWorkerUrl).not.toHaveBeenCalled();
  cleanup();
  FakeMap.instances = [];
  setMapWorker("/worker.mjs");
  await show(null);
  expect(setWorkerUrl).toHaveBeenCalledExactlyOnceWith("/worker.mjs");
});

test("without WebGL it shows a message, and the page stays", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  FakeMap.withoutWebGL = true;
  const { rerender } = render(<MapView />);
  await screen.findByText(/can't draw the map/);
  expect(screen.queryByRole("status")).toBeNull();
  rerender(<MapView fallback="12 Harbour Road" />);
  expect(screen.getByText("12 Harbour Road")).toBeTruthy();
  expect(warn).toHaveBeenCalledOnce();
  warn.mockRestore();
});

test("survives StrictMode's double mount", async () => {
  render(
    <StrictMode>
      <MapView>
        <Shapes data={zone("a")} />
      </MapView>
    </StrictMode>,
  );
  await vi.waitFor(() => expect(FakeMap.instances.length).toBeGreaterThan(0));
  await settle();
  expect(FakeMap.instances.at(-1)!.sources.size).toBe(1);
});

test("changing theme redraws the layers on the new style", async () => {
  const { map } = await show(<Shapes id="z" data={zone("a")} />);
  const styleName = () =>
    (map.setStyle.mock.calls.at(-1)?.[0] as { name: string }).name;

  act(() => document.documentElement.classList.add("dark"));
  await settle();
  expect(styleName()).toBe("Mundh Maps coastal dark");
  expect(map.sources.size).toBe(0);

  act(() => map.fire("style.load"));
  expect(ids(map)).toEqual(["shapes-z-fill", "shapes-z-outline"]);
  expect(map.getLayer("shapes-z-fill")!.paint!["fill-color"]).toBe("#2b435a");
});

test("switching theme back before the new style loads still ends right", async () => {
  const { map } = await show(<Shapes data={zone("a")} />);
  map.setStyle.mockImplementation(() => map.fire("styledataloading"));
  const { classList } = document.documentElement;
  act(() => classList.add("dark"));
  await settle();
  act(() => classList.remove("dark"));
  await settle();
  expect(map.setStyle).toHaveBeenCalledTimes(2);
  expect(map.sources.size).toBe(0);
  act(() => map.fire("style.load"));
  expect(map.sources.size).toBe(1);
  expect(map.setPaintProperty).not.toHaveBeenCalled();
});

test("basemap, scheme and globe choose the style", async () => {
  const { map, update } = await show(null, {
    basemap: "quiet",
    scheme: "dark",
  });
  const { style } = map.options as never as { style: { name: string } };
  expect(style.name).toBe("Mundh Maps quiet dark");
  expect(map.setProjection).not.toHaveBeenCalled();
  update(null, { basemap: "quiet", scheme: "dark", globe: true } as never);
  expect(map.setProjection).toHaveBeenCalledExactlyOnceWith({ type: "globe" });
});

test("a driven camera moves the map without echoing back", async () => {
  const onCameraChange = vi.fn();
  const { map, update } = await show(null, {
    camera: { zoom: 1 },
    onCameraChange,
  });
  map.jumpTo.mockImplementation(() => map.fire("move"));
  update(null, { camera: { zoom: 6 }, onCameraChange } as never);
  expect(map.jumpTo).toHaveBeenCalledOnce();
  expect(onCameraChange).not.toHaveBeenCalled();
  act(() => map.fire("move"));
  expect(onCameraChange).toHaveBeenCalledOnce();
});

test("shapes send new data, and only the paint that changed", async () => {
  const data = zone("a");
  const { map, update } = await show(
    <Shapes data={data} fill={{ "fill-color": "red", "fill-opacity": 0.5 }} />,
  );
  update(<Shapes data={data} fill={{ "fill-color": "red" }} />);
  expect(map.setPaintProperty.mock.calls.map((call) => call.slice(1))).toEqual([
    ["fill-opacity", undefined],
  ]);
  const next = zone("b");
  update(<Shapes data={next} fill={{ "fill-color": "red" }} />);
  expect(map.onlySource().setData).toHaveBeenCalledExactlyOnceWith(next);
});

test("a fill added later goes under its outline", async () => {
  const { map, update } = await show(
    <Shapes id="z" data={zone("a")} fill={false} />,
  );
  expect(ids(map)).toEqual(["shapes-z-outline"]);
  update(<Shapes id="z" data={zone("a")} />);
  expect(ids(map)).toEqual(["shapes-z-fill", "shapes-z-outline"]);
});

test("`below` places layers, and an unknown one is ignored", async () => {
  const { map } = await show(
    <>
      <Shapes id="base" data={zone("a")} fill={false} />
      <Dots id="under" data={zone("a")} below="shapes-base-outline" />
      <Dots id="over" data={zone("a")} below="not-there" />
    </>,
  );
  expect(ids(map)).toEqual([
    "dots-under-fill",
    "shapes-base-outline",
    "dots-over-fill",
  ]);
});

test("shapes report hover and selection with their properties", async () => {
  const [onHover, onSelect] = [vi.fn(), vi.fn()];
  const { map } = await show(
    <Shapes data={zone("a")} idKey="name" {...{ onHover, onSelect }} />,
  );
  const over = pointer({ id: "a", properties: { name: "a" } });
  map.fire("mousemove", over);
  map.fire("mousemove", over);
  expect(onHover).toHaveBeenCalledExactlyOnceWith({
    properties: { name: "a" },
    at: [3, 4],
  });
  expect(map.setFeatureState).toHaveBeenLastCalledWith(
    expect.objectContaining({ id: "a" }),
    { hover: true },
  );
  map.fire("click", over);
  expect(onSelect).toHaveBeenCalledOnce();
  map.fire("mouseleave");
  expect(onHover).toHaveBeenLastCalledWith(null);
  expect(map.canvas.style.cursor).toBe("");
});

test("arcs hand back the caller's own object", async () => {
  const arcs: { id: string | number; from: LngLat; to: LngLat }[] = [
    { id: 1, from: [0, 0], to: [9, 9] },
    { id: "2", from: [0, 0], to: [8, 8] },
  ];
  const onHover = vi.fn();
  const { map } = await show(<Arcs arcs={arcs} onHover={onHover} />);
  map.fire("mousemove", pointer({ id: 2 }));
  expect(onHover.mock.calls[0][0]).toBe(arcs[1]);
});

test("arcs take the short way across the date line", async () => {
  const { map } = await show(
    <Arcs arcs={[{ id: 1, from: [140, 35], to: [-123, 49] }]} />,
  );
  const { features } = map.onlySource().spec
    .data as GeoJSON.FeatureCollection<GeoJSON.LineString>;
  const line = features[0].geometry.coordinates;
  expect(line[0]).toEqual([140, 35]);
  expect(line.at(-1)![0]).toBeCloseTo(237);
  expect(line.at(-1)![1]).toBeCloseTo(49);
});

test("a path measures along its length", () => {
  const path = measurePath(drive);
  expect(path.pointAt(0)).toEqual([0, 0]);
  expect(path.pointAt(1)).toEqual([10, 10]);
  expect(path.pointAt(0.25)![0]).toBeCloseTo(5, 1);
  expect(path.upTo(0)).toEqual([]);
  expect(path.upTo(1)).toEqual(drive);
  expect(path.upTo(0.75).slice(0, 2)).toEqual(drive.slice(0, 2));
  expect(path.pointAt(7)).toEqual([10, 10]);
  expect(measurePath([]).pointAt(0.5)).toBeUndefined();
  expect(measurePath([[1, 2]]).pointAt(0.5)).toEqual([1, 2]);
  expect(
    measurePath([
      [1, 2],
      [1, 2],
    ]).pointAt(0.5),
  ).toEqual([1, 2]);
});

test("pins on a path follow its progress", async () => {
  const path = (progress?: number) => (
    <Path points={drive} progress={progress}>
      <PathPin stop="progress" label="Van" />
    </Path>
  );
  const { map, update } = await show(path());
  expect(FakeMarker.instances).toHaveLength(0);
  expect(map.layers).toHaveLength(1);
  update(path(0));
  expect(map.layers).toHaveLength(2);
  update(path(1));
  expect(FakeMarker.instances[0].lngLat).toEqual({ lng: 10, lat: 10 });
});

test("the raised path is on top, also after others arrive", async () => {
  const paths = (more: ReactNode) => (
    <>
      <Path id="a" points={drive} raised />
      <Path id="b" points={drive} raised />
      {more}
    </>
  );
  const { map, update } = await show(paths(null));
  expect(ids(map).at(-1)).toBe("path-b-whole");
  update(paths(<Path id="c" points={drive} />));
  act(() => map.fire("styledata"));
  expect(ids(map)[0]).toBe("path-c-whole");
});

test("clusters follow new data and settings", async () => {
  const { map, update } = await show(<Clusters data="/a.json" />);
  update(<Clusters data="/b.json" reach={80} />);
  const source = map.onlySource();
  expect(source.setData).toHaveBeenCalledExactlyOnceWith("/b.json");
  expect(source.setClusterOptions).toHaveBeenCalledExactlyOnceWith({
    cluster: true,
    clusterRadius: 80,
    clusterMaxZoom: 14,
  });
});

test("cluster counts use a bold upright font from the basemap", async () => {
  FakeMap.basemapLayers = ["Sea Bold Italic", "Town Medium", "City Bold"].map(
    (font) => ({
      id: font,
      type: "symbol",
      layout: { "text-font": [font] },
    }),
  );
  const { map } = await show(<Clusters id="h" data={harbours} />);
  expect(map.getLayer("clusters-h-counts")).toMatchObject({
    layout: { "text-font": ["City Bold"] },
  });
});

test("pressing a cluster zooms in, or calls you", async () => {
  const group = pointer({
    properties: { cluster_id: 7, point_count: 30 },
    geometry: { type: "Point", coordinates: [1, 2] },
  });
  const { map, update } = await show(<Clusters data={harbours} />);
  map.fire("click", group, "clusters-");
  await settle();
  expect(map.easeTo).toHaveBeenCalledExactlyOnceWith({
    center: [1, 2],
    zoom: 9,
  });

  const onSelectCluster = vi.fn();
  update(<Clusters data={harbours} onSelectCluster={onSelectCluster} />);
  map.fire("click", group, "clusters-");
  expect(onSelectCluster).toHaveBeenCalledExactlyOnceWith(30, [1, 2]);
});

test("a selectable pin works from the keyboard", async () => {
  const onSelect = vi.fn();
  await show(<Pin at={[0, 0]} label="Bakery" onSelect={onSelect} />);
  const pin = screen.getByRole("button", { name: "Bakery" });
  pin.focus();
  expect(document.activeElement).toBe(pin);
  for (const key of ["Enter", " ", "a"]) {
    pin.dispatchEvent(new KeyboardEvent("keypress", { key }));
  }
  expect(onSelect).toHaveBeenCalledTimes(2);
});

test("a plain pin isn't announced as a button", async () => {
  await show(<Pin at={[0, 0]} />);
  expect(FakeMarker.instances[0].element.hasAttribute("tabindex")).toBe(false);
});

test("pins tell keyboards and readers what they are", async () => {
  await show(
    <>
      <Pin at={[0, 0]} label="Opens" card="Fresh bread" />
      <Pin at={[1, 1]} label="Explains" hint="Open till six" />
      <Pin at={[2, 2]} label="Marks" />
    </>,
  );
  const seen = FakeMarker.instances.map(({ element }) =>
    ["role", "tabindex", "aria-label"].map((name) =>
      element.getAttribute(name),
    ),
  );
  expect(seen).toEqual([
    ["button", "0", "Opens"],
    ["img", "0", "Explains"],
    ["img", null, "Marks"],
  ]);
});

test("pins report where they were dropped", async () => {
  const onMove = vi.fn();
  await show(<Pin at={[1, 2]} onMove={onMove} />);
  const [marker] = FakeMarker.instances;
  expect(marker.setDraggable).toHaveBeenLastCalledWith(true);
  marker.lngLat = { lng: 5, lat: 6 };
  marker.fire("dragend");
  expect(onMove).toHaveBeenCalledExactlyOnceWith([5, 6]);
});

test("a pin's hint opens on focus, and its card is attached", async () => {
  await show(
    <Pin
      at={[0, 0]}
      hint="Open till six"
      card={{ children: "Fresh bread", closable: true }}
    />,
  );
  const [marker] = FakeMarker.instances;
  expect(marker.setPopup).toHaveBeenCalledOnce();
  expect(screen.queryByText("Open till six")).toBeNull();
  act(() => void marker.element.dispatchEvent(new Event("focus")));
  expect(screen.getByText("Open till six")).toBeTruthy();
  act(() => void marker.element.dispatchEvent(new Event("blur")));
  expect(screen.queryByText("Open till six")).toBeNull();
});

test("a pin's card can be a plain element", async () => {
  await show(<Pin at={[0, 0]} card={<p>Fresh bread</p>} />);
  expect(FakePopup.instances[0].content!.textContent).toBe("Fresh bread");
});

test("a card closes from its button, and only then says so", async () => {
  const onClose = vi.fn();
  const card = (
    <MapCard at={[0, 0]} closable onClose={onClose}>
      Harbour
    </MapCard>
  );
  const { update } = await show(card);
  act(() => screen.getByLabelText("Close").click());
  expect(onClose).toHaveBeenCalledOnce();
  update(null);
  expect(onClose).toHaveBeenCalledOnce();
});

test("fullscreen shows only where it works, and a refusal is harmless", async () => {
  const { unmount } = await show(<MapTools tools={["fullscreen"]} />);
  expect(screen.queryByLabelText("Toggle fullscreen")).toBeNull();
  unmount();

  FakeMap.instances = [];
  Object.defineProperty(document, "fullscreenEnabled", {
    value: true,
    configurable: true,
  });
  const { map } = await show(<MapTools tools={["fullscreen"]} />);
  const request = vi.fn(() => Promise.reject(new TypeError("refused")));
  map.getContainer().requestFullscreen = request;
  screen.getByLabelText("Toggle fullscreen").click();
  await settle();
  expect(request).toHaveBeenCalledOnce();
  Reflect.deleteProperty(document, "fullscreenEnabled");
});

test("location errors are passed on, and late answers ignored", async () => {
  const asked: [(ok: unknown) => void, (error: unknown) => void][] = [];
  vi.stubGlobal("navigator", {
    geolocation: {
      getCurrentPosition: (ok: never, fail: never) => asked.push([ok, fail]),
    },
  });
  const onLocateError = vi.fn();
  const { map, unmount } = await show(
    <MapTools tools={["locate"]} onLocateError={onLocateError} />,
  );
  const button = screen.getByLabelText("Find my location");
  act(() => button.click());
  asked[0][1]({ code: 1 });
  await settle();
  expect(onLocateError).toHaveBeenCalledExactlyOnceWith({ code: 1 });

  act(() => button.click());
  unmount();
  asked[1][0]({ coords: { longitude: 1, latitude: 2 } });
  await settle();
  expect(map.flyTo).not.toHaveBeenCalled();
});

test("dots land inside their shape, on an even grid", () => {
  const diamond: GeoJSON.FeatureCollection = {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "Polygon",
          coordinates: [
            [
              [-30, 0],
              [0, -30],
              [30, 0],
              [0, 30],
              [-30, 0],
            ],
          ],
        },
      },
    ],
  };
  for (const globe of [true, false]) {
    const grid = { gap: 2, size: 0.5, globe };
    const dots = dotted(diamond, grid).features[0].geometry.coordinates;
    expect(dots.length).toBeGreaterThan(300);
    for (const [ring] of dots) {
      // Opposite vertices of the circle meet in its centre.
      const lng = (ring[0][0] + ring[8][0]) / 2;
      expect(Math.abs(lng) + Math.abs(ring[0][1])).toBeLessThanOrEqual(30.001);
    }
  }
  const count = (gap: number) =>
    dotted(diamond, { gap, size: 0.5, globe: true }).features[0].geometry
      .coordinates.length;
  // The diamond covers 1800 square degrees.
  expect(count(1) / 1800).toBeCloseTo(1, 0);
  expect(count(0)).toBe(0);
});
