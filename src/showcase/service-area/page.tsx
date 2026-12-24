"use client";

import { Home, MapPin } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  MapTools,
  MapView,
  Pin,
  Shapes,
  type LngLat,
} from "@/components/ui/map";

const base: LngLat = [-122.3045, 49.0504];
const kmPerDegree = 111.2;

// Nearest first. Change the distances and fees to your own.
const zones = [
  { within: 8, fee: 0, color: "#3f8f74" },
  { within: 20, fee: 25, color: "#2f8fbd" },
  { within: 40, fee: 60, color: "#c2187f" },
];

const areas: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: zones
    .map(({ within, color }, index) => ({
      type: "Feature" as const,
      properties: { color },
      geometry: {
        type: "Polygon" as const,
        coordinates: [
          circle(base, within),
          // A hole where the nearer zone is.
          ...(index > 0 ? [circle(base, zones[index - 1].within)] : []),
        ],
      },
    }))
    // Nearest last, so its outline is drawn over the edge of the next hole.
    .reverse(),
};

/** Drop the pin on a customer to see if you go there, and for how much. */
export default function ServiceArea() {
  const [customer, setCustomer] = useState<LngLat>([-122.46, 49.09]);
  const km = distance(base, customer);
  const zone = zones.find(({ within }) => km <= within);

  return (
    <main className="relative h-dvh">
      <MapView center={[-122.36, 49.08]} zoom={8.7}>
        <Shapes
          data={areas}
          fill={{ "fill-color": ["get", "color"], "fill-opacity": 0.12 }}
          outline={{ "line-color": ["get", "color"], "line-width": 1.5 }}
        />
        <Pin at={base} label="Our shop" hint="Our shop">
          <span className="bg-foreground text-background grid size-8 place-items-center rounded-full border-2 border-white shadow-md">
            <Home className="size-4" />
          </span>
        </Pin>
        <Pin
          at={customer}
          label="Customer"
          hint="Drag me"
          onDrag={setCustomer}
          options={{ anchor: "bottom" }}
          className="cursor-grab active:cursor-grabbing"
        >
          <MapPin
            className="size-11 drop-shadow-md"
            fill={zone?.color ?? "#6b7f90"}
            stroke="#fff"
            strokeWidth={1.5}
          />
        </Pin>
        <MapTools />
      </MapView>

      <section className="bg-background absolute inset-x-3 top-3 z-10 rounded-xl border p-5 shadow-lg md:inset-x-auto md:top-6 md:left-6 md:w-80">
        <h1 className="text-muted-foreground">Drag the pin to an address</h1>
        <p aria-live="polite" className="mt-1">
          <strong className="block text-3xl font-extrabold tracking-tight">
            {!zone && "Too far for us"}
            {zone && (zone.fee ? `$${zone.fee} travel fee` : "No travel fee")}
          </strong>
          <span className="text-muted-foreground tabular-nums">
            {km.toFixed(1)} km from the shop
          </span>
        </p>
        <ul className="mt-4 space-y-1.5 border-t pt-4 text-sm">
          {zones.map(({ within, fee, color }) => (
            <li key={within} className="flex items-center gap-2.5">
              <i
                className="size-3 rounded-full"
                style={{ background: color }}
              />
              <span className="flex-1">Within {within} km</span>
              <b>{fee ? `$${fee}` : "Free"}</b>
            </li>
          ))}
        </ul>
        <Button className="mt-5 w-full" disabled={!zone}>
          Book this address
        </Button>
      </section>
    </main>
  );
}

/** Straight-line distance. Fine up to a few hundred kilometres. */
function distance(from: LngLat, to: LngLat) {
  const east = (to[0] - from[0]) * narrowing(from);
  return Math.hypot(east, to[1] - from[1]) * kmPerDegree;
}

function circle(center: LngLat, km: number): LngLat[] {
  const reach = km / kmPerDegree;
  return Array.from({ length: 73 }, (_, i) => {
    const angle = ((i % 72) * Math.PI) / 36;
    return [
      center[0] + (Math.cos(angle) * reach) / narrowing(center),
      center[1] + Math.sin(angle) * reach,
    ];
  });
}

/** How much shorter a degree of longitude is than one of latitude. */
function narrowing([, lat]: LngLat) {
  return Math.cos((lat * Math.PI) / 180);
}
