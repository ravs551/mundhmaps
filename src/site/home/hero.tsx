"use client";

import { useState, type ReactNode } from "react";

import {
  Arcs,
  Clusters,
  MapLegend,
  MapTools,
  MapView,
  Path,
  Pin,
  Shapes,
  type LegendItem,
} from "@/components/ui/map";
import { CopyButton } from "@/site/code/copy-button";
import { flights, homeRoute, radius, sample, towns } from "./hero-data";
import type { HeroPart } from "./hero-code";

const [raspberry, blue, green] = ["#c2187f", "#2f8fbd", "#3f8f74"];

const layers: LegendItem[] = [
  { id: "pins", label: "Pins", color: raspberry },
  { id: "route", label: "Path", color: raspberry, symbol: "line" },
  { id: "arcs", label: "Arcs", color: blue, symbol: "dashed" },
  { id: "area", label: "Shape", color: green, symbol: "area" },
  { id: "clusters", label: "Clusters", color: blue, symbol: "cluster" },
];

/** A live map, switches for its layers, and the code that draws it. */
export function Hero({
  children,
  code,
}: {
  children: ReactNode;
  code: HeroPart[];
}) {
  const [on, setOn] = useState(["pins", "route", "arcs"]);
  const shown = code.filter(({ id }) => {
    return id === "open" || id === "close" || on.includes(id);
  });

  return (
    <section className="grid grid-cols-[minmax(0,1fr)] lg:h-[clamp(38rem,calc(100dvh-3.75rem),54rem)] lg:grid-cols-[27rem_minmax(0,1fr)]">
      <div className="flex flex-col justify-between gap-8 lg:border-r">
        <div className="px-5 pt-10 md:px-8 lg:pt-12">{children}</div>
        <div className="bg-code border-t max-lg:order-last">
          <div className="flex items-center justify-between py-1 pr-2 pl-5 md:pl-8">
            <h2 className="text-sm font-bold">The code for this map</h2>
            <CopyButton text={shown.map(({ code }) => code).join("\n")} />
          </div>
          <div className="h-60 overflow-auto px-5 pb-5 text-[0.8125rem] leading-relaxed md:px-8">
            {shown.map(({ id, html }) => (
              <div key={id} dangerouslySetInnerHTML={{ __html: html }} />
            ))}
          </div>
        </div>
      </div>

      <div className="relative max-lg:order-first lg:h-full">
        <MapView
          bounds={[
            [-124.02, 48.38],
            [-122.2, 49.34],
          ]}
          fitBoundsOptions={{
            padding: { top: 40, bottom: 40, left: 30, right: 80 },
          }}
          minZoom={3}
          cooperativeGestures
          className="h-[23rem] lg:h-full"
        >
          {on.includes("area") && (
            <Shapes
              data={radius}
              fill={{ "fill-color": green, "fill-opacity": 0.22 }}
              outline={{ "line-color": green, "line-width": 2 }}
            />
          )}
          {on.includes("route") && <Path points={homeRoute} />}
          {on.includes("arcs") && (
            <Arcs
              arcs={flights}
              line={{ "line-dasharray": [2, 1.5], "line-width": 2.5 }}
            />
          )}
          {on.includes("clusters") && <Clusters data={sample} />}
          {on.includes("pins") &&
            towns.map((town) => (
              <Pin
                key={town.name}
                at={town.at}
                label={town.name}
                card={
                  <>
                    <b>{town.name}</b>
                    <p className="text-muted-foreground">{town.note}</p>
                  </>
                }
              />
            ))}
          <MapTools corner="top-left" />
        </MapView>
        <MapLegend
          title="Switch layers"
          items={layers}
          value={on}
          onValueChange={setOn}
          className="p-4 max-lg:rounded-none max-lg:border-x-0 max-lg:px-5 max-lg:shadow-none lg:absolute lg:right-3 lg:bottom-12 lg:w-44 lg:rounded-xl lg:shadow-lg lg:shadow-[#2f6f94]/15 dark:lg:shadow-black/30"
        />
      </div>
    </section>
  );
}
