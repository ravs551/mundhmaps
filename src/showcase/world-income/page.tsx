"use client";

import type { ExpressionSpecification } from "maplibre-gl";
import { useState } from "react";

import {
  MapCard,
  MapTools,
  MapView,
  Shapes,
  type LngLat,
} from "@/components/ui/map";

// Natural Earth: public domain borders that carry population and GDP.
const countries =
  "https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson";

type Country = {
  ADM0_A3: string;
  NAME: string;
  POP_EST: number;
  /** In millions of US dollars. */
  GDP_MD: number;
  GDP_YEAR: number;
};

const steps = [
  { from: 0, color: "#dcebf2" },
  { from: 2_000, color: "#b5d6e5" },
  { from: 6_000, color: "#7fb7d1" },
  { from: 15_000, color: "#468fb3" },
  { from: 35_000, color: "#23658a" },
  { from: 60_000, color: "#173049" },
];

const perPerson: ExpressionSpecification = [
  "/",
  ["*", ["get", "GDP_MD"], 1_000_000],
  ["max", 1, ["get", "POP_EST"]],
];

const dollars = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "USD",
  maximumSignificantDigits: 2,
});

/** Countries shaded by income, with numbers that ship inside the borders. */
export default function WorldIncome() {
  const [over, setOver] = useState<{ country: Country; at: LngLat }>();

  return (
    <main className="relative h-dvh">
      <MapView basemap="none" center={[12, 28]} zoom={1.4}>
        <Shapes<Country>
          data={countries}
          idKey="ADM0_A3"
          fill={{
            "fill-color": [
              "step",
              perPerson,
              steps[0].color,
              ...steps.slice(1).flatMap(({ from, color }) => [from, color]),
            ] as never,
          }}
          hoverFill={{ "fill-color": "#c2187f" }}
          onHover={(pointer) =>
            setOver(
              pointer
                ? { country: pointer.properties, at: pointer.at }
                : undefined,
            )
          }
        />
        {over && (
          <MapCard
            key={over.country.ADM0_A3}
            at={over.at}
            className="pointer-events-none"
          >
            <p className="font-bold">{over.country.NAME}</p>
            <p className="text-muted-foreground">
              {dollars.format(
                (over.country.GDP_MD * 1_000_000) / over.country.POP_EST,
              )}{" "}
              a person, {over.country.GDP_YEAR}
            </p>
          </MapCard>
        )}
        <MapTools corner="top-right" />
      </MapView>

      <section className="bg-background/95 absolute inset-x-3 bottom-3 z-10 rounded-xl border p-4 shadow-lg md:inset-x-auto md:bottom-6 md:left-6 md:w-96">
        <h1 className="text-xl font-extrabold tracking-tight">
          Yearly income per person
        </h1>
        <p className="text-muted-foreground text-sm">
          GDP divided by population. Point at a country.
        </p>
        <ol className="mt-3 flex">
          {steps.map(({ from, color }) => (
            <li key={from} className="flex-1 text-xs tabular-nums">
              <span className="block h-3" style={{ background: color }} />
              {from ? `$${from / 1000}k` : "$0"}
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
