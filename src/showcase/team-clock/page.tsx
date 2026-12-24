"use client";

import { useRef, useState, useSyncExternalStore } from "react";

import {
  Dots,
  MapView,
  Pin,
  useGeoJSON,
  type MapInstance,
} from "@/components/ui/map";
import { cn } from "@/lib/utils";
import { team, type Teammate } from "./data";

const countries =
  "https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson";
const workday = { from: 9, to: 17 };

/** Who is at work right now, and who will be in a few hours. */
export default function TeamClock() {
  const map = useRef<MapInstance>(null);
  const { data: land } = useGeoJSON(countries);
  const [ahead, setAhead] = useState(0);
  const now = useMinute();
  const people = team.map((mate) => ({
    ...mate,
    ...localTime(mate, now + ahead * 3_600_000),
  }));
  const working = people.filter((mate) => mate.working).length;

  return (
    <main className="flex h-dvh flex-col md:flex-row">
      <section className="flex min-h-0 flex-1 flex-col p-5 max-md:order-last md:w-96 md:flex-none md:p-8">
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight">
          {working} of {team.length} at work{" "}
          {ahead === 0 ? "now" : `in ${ahead} h`}
        </h1>
        <label className="text-muted-foreground mt-4 block text-sm">
          Look ahead
          <input
            type="range"
            min={0}
            max={23}
            value={ahead}
            onChange={(event) => setAhead(Number(event.target.value))}
            aria-valuetext={`${ahead} hours`}
            className="accent-primary mt-1 block w-full"
          />
        </label>
        <ul className="mt-4 min-h-0 flex-1 overflow-y-auto">
          {people.map(({ name, city, at, time, working }) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => map.current?.easeTo({ center: at })}
                className="hover:bg-accent focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left outline-none focus-visible:ring-2"
              >
                <Face name={name} working={working} />
                <span className="flex-1 leading-tight">
                  <span className="block font-bold">{name}</span>
                  <span className="text-muted-foreground text-sm">{city}</span>
                </span>
                <span className={cn("tabular-nums", working && "font-bold")}>
                  {time}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <MapView
        ref={map}
        basemap="none"
        globe
        center={[20, 25]}
        zoom={1.7}
        busy={!land}
        className="h-1/2 md:h-full md:flex-1"
      >
        {land && <Dots data={land} gap={2} />}
        {people.map(({ name, at, time, working }) => (
          <Pin key={name} at={at} label={`${name}, ${time}`} hint={time}>
            <Face name={name} working={working} />
          </Pin>
        ))}
      </MapView>
    </main>
  );
}

function Face({ name, working }: { name: string; working: boolean }) {
  return (
    <span
      className={cn(
        "bg-background grid size-9 place-items-center rounded-xl border-2 font-extrabold",
        working
          ? "border-[#3f8f74] text-[#2c6b56] dark:text-[#8fd0b8]"
          : "text-muted-foreground",
      )}
    >
      {name[0]}
    </span>
  );
}

function localTime({ zone }: Teammate, moment: number) {
  const time = new Date(moment).toLocaleTimeString("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
  });
  const hour = Number(time.slice(0, 2));
  return { time, working: hour >= workday.from && hour < workday.to };
}

/** The time, moving once a minute. */
function useMinute() {
  return useSyncExternalStore(
    (tick) => {
      const timer = setInterval(tick, 1000);
      return () => clearInterval(timer);
    },
    () => Math.floor(Date.now() / 60_000) * 60_000,
    () => 0,
  );
}
