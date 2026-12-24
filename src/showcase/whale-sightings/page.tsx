"use client";

import { useMemo, useState } from "react";

import {
  Clusters,
  MapCard,
  MapTools,
  MapView,
  type LngLat,
} from "@/components/ui/map";
import { cn } from "@/lib/utils";
import { sightings, species, type Species } from "./data";

const months = "JFMAMJJASOND".split("");
const monthName = (month: number) =>
  new Date(2026, month).toLocaleString("en", { month: "long" });

/** Hundreds of reports, grouped until you zoom in. */
export default function WhaleSightings() {
  const [kind, setKind] = useState<Species>();
  const [month, setMonth] = useState<number>();
  const [picked, setPicked] = useState<{
    at: LngLat;
    species: Species;
    month: number;
  }>();

  const ofKind = useMemo(
    () => sightings.filter((s) => !kind || s.properties.species === kind),
    [kind],
  );
  const shown = useMemo(
    () =>
      ofKind.filter((s) => month === undefined || s.properties.month === month),
    [ofKind, month],
  );
  const data = useMemo(
    () => ({ type: "FeatureCollection" as const, features: shown }),
    [shown],
  );
  const perMonth = months.map(
    (_, index) => ofKind.filter((s) => s.properties.month === index).length,
  );
  const busiest = Math.max(...perMonth);

  return (
    <main className="relative h-dvh">
      <MapView
        bounds={[
          [-124.8, 48.15],
          [-122.8, 49.75],
        ]}
      >
        <Clusters
          data={data}
          steps={[
            { from: 0, color: "#4d9dc0", radius: 16 },
            { from: 30, color: "#23709a", radius: 22 },
            { from: 120, color: "#173049", radius: 30 },
          ]}
          onSelectPoint={(sighting, at) => setPicked({ ...sighting, at })}
        />
        {picked && (
          <MapCard
            key={String(picked.at)}
            at={picked.at}
            closable
            onClose={() => setPicked(undefined)}
          >
            <p className="pr-7 font-bold">{picked.species}</p>
            <p className="text-muted-foreground">
              Seen in {monthName(picked.month)}
            </p>
          </MapCard>
        )}
        <MapTools corner="top-right" />
      </MapView>

      <section className="bg-background absolute inset-x-3 bottom-3 z-10 rounded-xl border p-4 shadow-lg md:inset-x-auto md:bottom-6 md:left-6 md:w-96">
        <h1 className="text-xl font-extrabold tracking-tight tabular-nums">
          {shown.length.toLocaleString("en")} sightings
          {month !== undefined && ` in ${monthName(month)}`}
        </h1>
        <div role="group" aria-label="Species" className="mt-3 flex gap-1">
          {species.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={kind === name}
              onClick={() => setKind(kind === name ? undefined : name)}
              className={cn(
                "focus-visible:ring-ring cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium outline-none focus-visible:ring-2",
                kind === name
                  ? "border-primary bg-primary text-primary-foreground"
                  : "hover:bg-accent",
              )}
            >
              {name}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label="Month"
          className="mt-4 grid h-24 grid-cols-12 items-end gap-1"
        >
          {months.map((letter, index) => (
            <button
              key={index}
              type="button"
              aria-label={`${monthName(index)}, ${perMonth[index]} sightings`}
              aria-pressed={month === index}
              onClick={() => setMonth(month === index ? undefined : index)}
              className="group focus-visible:ring-ring flex h-full cursor-pointer flex-col justify-end rounded-sm text-center text-xs outline-none focus-visible:ring-2"
            >
              <span
                style={{ height: `${(perMonth[index] / busiest) * 75}%` }}
                className={cn(
                  "group-hover:bg-primary/60 mb-1 block rounded-t-sm bg-[#8fc0d6]",
                  month === index && "bg-primary",
                )}
              />
              {letter}
            </button>
          ))}
        </div>
        <p className="text-muted-foreground mt-2 text-xs">Sample data.</p>
      </section>
    </main>
  );
}
