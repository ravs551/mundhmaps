"use client";

import { useState } from "react";

import { Arcs, MapTools, MapView, Pin } from "@/components/ui/map";
import { cn } from "@/lib/utils";
import { airports, flights, type Flight } from "./data";

const cityOf = (code: string) => airports[code].city;

/** A small airline's network. Pick an airport to see only its flights. */
export default function FlightDesk() {
  const [airport, setAirport] = useState<string>();
  const [over, setOver] = useState<Flight | null>(null);
  const shown = flights.filter(
    ({ codes }) => !airport || codes.includes(airport),
  );
  const weekly = shown.reduce((sum, flight) => sum + flight.weekly, 0);

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b p-5 md:px-8">
        <div aria-live="polite">
          <h1 className="text-2xl font-extrabold tracking-tight">
            {over
              ? over.codes.map(cityOf).join(" to ")
              : airport
                ? `Flights from ${cityOf(airport)}`
                : "All flights"}
          </h1>
          <p className="text-muted-foreground tabular-nums">
            {over ? over.weekly : weekly} a week
            {!over && `, ${shown.length} routes`}
          </p>
        </div>
        <div role="group" aria-label="Airport" className="flex flex-wrap gap-1">
          {Object.keys(airports).map((code) => (
            <button
              key={code}
              type="button"
              title={cityOf(code)}
              aria-pressed={code === airport}
              onClick={() => setAirport(code === airport ? undefined : code)}
              className={cn(
                "focus-visible:ring-ring cursor-pointer rounded-md px-3 py-2 font-mono text-sm font-semibold outline-none focus-visible:ring-2",
                code === airport
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-accent",
              )}
            >
              {code}
            </button>
          ))}
        </div>
      </header>

      <MapView
        basemap="quiet"
        className="min-h-0 flex-1"
        bounds={[
          [-126, 40],
          [-60, 57],
        ]}
        fitBoundsOptions={{ padding: 30 }}
      >
        <Arcs
          arcs={shown}
          bend={-0.18}
          line={{
            "line-color": "#2f8fbd",
            "line-opacity": 0.8,
            "line-width": [
              "interpolate",
              ["linear"],
              ["get", "weekly"],
              8,
              1.5,
              45,
              7,
            ],
          }}
          hoverLine={{ "line-color": "#c2187f" }}
          onHover={setOver}
        />
        {Object.entries(airports).map(([code, { city, at }]) => (
          <Pin
            key={code}
            at={at}
            label={city}
            hint={city}
            caption={code}
            captionSide="below"
            onSelect={() => setAirport(code === airport ? undefined : code)}
          >
            <div
              className={cn(
                "size-3.5 rounded-full border-[3px] border-[#173049] bg-white",
                code === airport && "border-[#c2187f]",
              )}
            />
          </Pin>
        ))}
        <MapTools />
      </MapView>
    </main>
  );
}
