"use client";

import { useRef, useState } from "react";

import {
  Dots,
  MapTools,
  MapView,
  Pin,
  useGeoJSON,
  type LngLat,
  type MapInstance,
} from "@/components/ui/map";
import { cn } from "@/lib/utils";

// Public domain, updated every few minutes.
const feed =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson";
const countries =
  "https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson";

type Quakes = GeoJSON.FeatureCollection<
  GeoJSON.Point,
  { mag: number; place: string | null; time: number }
>;

/** This week's stronger earthquakes, live from the US Geological Survey. */
export default function QuakeWatch() {
  const map = useRef<MapInstance>(null);
  const land = useGeoJSON(countries);
  const { data, error } = useGeoJSON<Quakes>(feed);
  const [least, setLeast] = useState(5);
  const [picked, setPicked] = useState<string>();

  const quakes = (data?.features ?? [])
    .map(({ id, geometry, properties }) => ({
      id: String(id),
      at: geometry.coordinates.slice(0, 2) as LngLat,
      depth: Math.round(geometry.coordinates[2]),
      ...properties,
    }))
    .filter(({ mag }) => mag >= least)
    .sort((a, b) => b.mag - a.mag);

  function pick(id: string, at: LngLat) {
    setPicked(id);
    map.current?.easeTo({ center: at, duration: 900 });
  }

  return (
    <main className="flex h-dvh flex-col md:flex-row">
      <MapView
        ref={map}
        basemap="none"
        globe
        center={[165, 15]}
        zoom={1.6}
        className="h-1/2 md:h-full md:flex-1"
        busy={!land.data && !land.error}
      >
        {land.data && <Dots data={land.data} gap={2} />}
        {quakes.map(({ id, at, mag, place }) => (
          <Pin
            key={id}
            at={at}
            label={`Magnitude ${mag.toFixed(1)}, ${place ?? "at sea"}`}
            hint={place ?? "At sea"}
            onSelect={() => pick(id, at)}
          >
            <div
              style={{ width: 6 + (mag - 4) * 11, height: 6 + (mag - 4) * 11 }}
              className={cn(
                "rounded-full border-2 border-[#c2187f] bg-[#c2187f]/30",
                id === picked && "bg-[#c2187f]",
              )}
            />
          </Pin>
        ))}
        <MapTools />
      </MapView>

      <section className="flex min-h-0 flex-1 flex-col border-t md:w-96 md:flex-none md:border-t-0 md:border-l">
        <header className="border-b p-5">
          <h1 className="text-2xl font-extrabold tracking-tight">
            {data ? `${quakes.length} earthquakes` : "Earthquakes"} this week
          </h1>
          <label className="mt-3 flex items-center gap-3 text-sm">
            <span className="w-32 tabular-nums">
              Magnitude {least.toFixed(1)}+
            </span>
            <input
              type="range"
              min={4.5}
              max={7}
              step={0.1}
              value={least}
              onChange={(event) => setLeast(Number(event.target.value))}
              className="accent-primary flex-1"
            />
          </label>
        </header>
        <ul className="min-h-0 flex-1 overflow-y-auto p-2">
          {quakes.map(({ id, at, mag, place, depth, time }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => pick(id, at)}
                aria-pressed={id === picked}
                className={cn(
                  "hover:bg-accent focus-visible:ring-ring flex w-full cursor-pointer items-center gap-4 rounded-lg px-3 py-2.5 text-left outline-none focus-visible:ring-2",
                  id === picked && "bg-secondary",
                )}
              >
                <b className="text-primary w-9 text-xl tabular-nums">
                  {mag.toFixed(1)}
                </b>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {place ?? "At sea"}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    {new Date(time).toLocaleDateString("en", {
                      weekday: "long",
                    })}
                    , {depth} km deep
                  </span>
                </span>
              </button>
            </li>
          ))}
          {error && (
            <li className="text-muted-foreground p-4">
              The earthquake feed didn’t answer. Reload to try again.
            </li>
          )}
          {data && quakes.length === 0 && (
            <li className="text-muted-foreground p-4">
              Nothing that strong this week. Lower the magnitude to see more.
            </li>
          )}
        </ul>
      </section>
    </main>
  );
}
