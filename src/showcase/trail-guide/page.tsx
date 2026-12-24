"use client";

import { useState, type PointerEvent } from "react";

import {
  MapTools,
  MapView,
  Path,
  PathPin,
  type LngLat,
} from "@/components/ui/map";
import { trail } from "./data";

const points = trail.map(([lng, lat]): LngLat => [lng, lat]);
const profile = readProfile();

/** A trail and its climb. Move along the profile to walk the map. */
export default function TrailGuide() {
  const [walked, setWalked] = useState(0.35);
  const here = heightAt(walked);

  return (
    <main className="flex h-dvh flex-col">
      <MapView
        className="min-h-0 flex-1"
        bounds={[
          [-122.1668, 49.0798],
          [-122.1562, 49.0874],
        ]}
        fitBoundsOptions={{ padding: 40 }}
      >
        <Path
          points={points}
          color="#3f8f74"
          width={5}
          progress={walked}
          done={{ color: "#c2187f" }}
        >
          <PathPin stop="start" caption="Trailhead" captionSide="below">
            <Dot className="bg-[#3f8f74]" />
          </PathPin>
          <PathPin stop="end" caption="Viewpoint">
            <Dot className="bg-[#3f8f74]" />
          </PathPin>
          <PathPin stop="progress" label="You are here">
            <Dot className="size-5 bg-[#c2187f]" />
          </PathPin>
        </Path>
        <MapTools corner="top-right" tools={["zoom", "fullscreen"]} />
      </MapView>

      <section className="border-t p-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Abby Grind
            </h1>
            <p className="text-muted-foreground">
              Sumas Mountain, Abbotsford. Steep from the start.
            </p>
          </div>
          <dl className="flex gap-8 tabular-nums">
            <Fact name="One way" value={`${profile.km.toFixed(1)} km`} />
            <Fact name="Climb" value={`${profile.climb} m`} />
            <Fact name="You are at" value={`${here} m`} />
          </dl>
        </div>
        <Profile walked={walked} onWalk={setWalked} />
      </section>
    </main>
  );
}

function Dot({ className }: { className: string }) {
  return (
    <div
      className={`size-3.5 rounded-full border-2 border-white shadow ${className}`}
    />
  );
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground text-sm">{name}</dt>
      <dd className="text-lg font-bold">{value}</dd>
    </div>
  );
}

function Profile({
  walked,
  onWalk,
}: {
  walked: number;
  onWalk: (share: number) => void;
}) {
  function follow(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    onWalk(Math.min(1, Math.max(0, (event.clientX - left) / width)));
  }

  return (
    <div className="relative mt-4 h-28 touch-none" onPointerMove={follow}>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
        className="bg-secondary size-full rounded-lg"
      >
        <path d={profile.area} className="fill-[#3f8f74]/35" />
        <clipPath id="walked">
          <rect width={walked * 100} height="100" />
        </clipPath>
        <path
          d={profile.area}
          clipPath="url(#walked)"
          className="fill-[#c2187f]/60"
        />
      </svg>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={walked}
        onChange={(event) => onWalk(Number(event.target.value))}
        aria-label="Position on the trail"
        aria-valuetext={`${heightAt(walked)} metres up`}
        className="accent-primary absolute inset-x-0 -bottom-2 w-full"
      />
    </div>
  );
}

function readProfile() {
  let km = 0;
  const steps = trail.map(([lng, lat, height], i) => {
    if (i > 0) {
      const [fromLng, fromLat] = trail[i - 1];
      const east = (lng - fromLng) * Math.cos((lat * Math.PI) / 180);
      km += Math.hypot(east, lat - fromLat) * 111.2;
    }
    return { km, height };
  });
  const heights = steps.map((step) => step.height);
  const [low, high] = [Math.min(...heights), Math.max(...heights)];
  const outline = steps.map(
    (step) =>
      `${(step.km / km) * 100},${95 - ((step.height - low) / (high - low)) * 85}`,
  );
  return {
    km,
    climb: high - low,
    steps,
    area: `M0,100 L${outline.join(" L")} L100,100 Z`,
  };
}

function heightAt(share: number) {
  const { steps, km } = profile;
  return steps.find((step) => step.km >= share * km)?.height ?? 0;
}
