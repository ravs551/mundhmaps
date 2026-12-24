"use client";

import { Search } from "lucide-react";
import { useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import {
  MapCard,
  MapTools,
  MapView,
  Pin,
  type LngLat,
  type MapInstance,
} from "@/components/ui/map";
import { cn } from "@/lib/utils";
import { shops, type Shop } from "./data";

/** Shops sorted by distance from the middle of the map, as you move it. */
export default function ShopFinder() {
  const map = useRef<MapInstance>(null);
  const [middle, setMiddle] = useState<LngLat>([-123.115, 49.262]);
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<Shop>();

  const wanted = search.trim().toLowerCase();
  const found = shops
    .filter(({ name, area, offers }) =>
      `${name} ${area} ${offers}`.toLowerCase().includes(wanted),
    )
    .map((shop) => ({ shop, km: distance(middle, shop.at) }))
    .sort((a, b) => a.km - b.km);

  function pick(shop: Shop) {
    setPicked(shop);
    map.current?.easeTo({ center: shop.at, zoom: 13.5 });
  }

  return (
    <main className="flex h-dvh flex-col-reverse md:flex-row-reverse">
      <section className="flex min-h-0 flex-1 flex-col md:w-[22rem] md:flex-none md:border-l">
        <div className="border-b p-4">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Find a bakery
          </h1>
          <label className="relative mt-3 block">
            <span className="sr-only">Search by name, area or food</span>
            <Search className="text-muted-foreground absolute top-2.5 left-3 size-4" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Name, area or food"
              className="pl-9"
            />
          </label>
        </div>
        <ul className="min-h-0 flex-1 divide-y overflow-y-auto">
          {found.map(({ shop, km }) => (
            <li key={shop.name}>
              <button
                type="button"
                onClick={() => pick(shop)}
                aria-pressed={shop === picked}
                className={cn(
                  "hover:bg-accent focus-visible:ring-ring flex w-full cursor-pointer gap-4 p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset",
                  shop === picked && "bg-secondary",
                )}
              >
                <span className="flex-1">
                  <span className="block font-bold">{shop.name}</span>
                  <span className="text-muted-foreground block text-sm">
                    {shop.area}. {shop.offers}
                  </span>
                </span>
                <span className="text-sm tabular-nums">{km.toFixed(1)} km</span>
              </button>
            </li>
          ))}
          {found.length === 0 && (
            <li className="text-muted-foreground p-6">
              No bakery matches “{search}”. Try an area, such as Gastown.
            </li>
          )}
        </ul>
      </section>

      <MapView
        ref={map}
        className="h-[45%] md:h-full md:flex-1"
        center={middle}
        zoom={11.6}
        onCameraChange={({ center }) => setMiddle(center)}
      >
        {found.map(({ shop }) => (
          <Pin
            key={shop.name}
            at={shop.at}
            label={shop.name}
            onSelect={() => pick(shop)}
          >
            <div
              className={cn(
                "size-5 -rotate-45 rounded-full rounded-bl-none border-2 border-white bg-[#c2187f] shadow-md transition-transform",
                shop === picked && "scale-140",
              )}
            />
          </Pin>
        ))}
        {picked && (
          <MapCard
            key={picked.name}
            at={picked.at}
            closable
            onClose={() => setPicked(undefined)}
            options={{ closeOnClick: false }}
            className="w-56"
          >
            <p className="pr-6 text-base font-bold">{picked.name}</p>
            <p className="text-muted-foreground">{picked.offers}</p>
            <p className="mt-2 tabular-nums">
              Open {picked.hours.map((hour) => `${hour}:00`).join(" to ")}
            </p>
          </MapCard>
        )}
        <MapTools tools={["zoom", "locate"]} />
      </MapView>
    </main>
  );
}

function distance([lng, lat]: LngLat, [toLng, toLat]: LngLat) {
  const east = (toLng - lng) * Math.cos((lat * Math.PI) / 180);
  return Math.hypot(east, toLat - lat) * 111.2;
}
