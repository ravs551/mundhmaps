"use client";

import { Ship } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import { MapTools, MapView, Path, PathPin } from "@/components/ui/map";
import { cn } from "@/lib/utils";
import { crossings, type Crossing } from "./data";

/** Ferries on the water right now, worked out from a timetable. */
export default function FerryCrossings() {
  const [picked, setPicked] = useState<string>();
  const now = useMinutes();

  return (
    <main className="relative h-dvh">
      <MapView
        bounds={[
          [-124.02, 48.62],
          [-123.0, 49.5],
        ]}
        fitBoundsOptions={{ padding: 40 }}
      >
        {crossings.map((crossing) => (
          <Path
            key={crossing.id}
            points={crossing.line}
            color={crossing.color}
            width={crossing.id === picked ? 5 : 3}
            opacity={!picked || crossing.id === picked ? 0.9 : 0.35}
            dash={[1.5, 1.5]}
            raised={crossing.id === picked}
            onSelect={() => setPicked(crossing.id)}
          >
            {sailings(crossing, now).map((sailing) => (
              <PathPin
                key={sailing.departed}
                stop={sailing.share}
                label={`Ferry to ${crossing.to}`}
                hint={`To ${crossing.to}, ${sailing.left} min left`}
                onSelect={() => setPicked(crossing.id)}
              >
                <span
                  style={{ background: crossing.color }}
                  className="grid size-7 place-items-center rounded-full border-2 border-white text-white shadow-md"
                >
                  <Ship className="size-3.5" />
                </span>
              </PathPin>
            ))}
          </Path>
        ))}
        <MapTools corner="top-right" />
      </MapView>

      <section className="bg-background/95 absolute inset-x-3 bottom-3 z-10 rounded-xl border p-2 shadow-lg md:inset-x-auto md:top-5 md:bottom-auto md:left-5 md:w-80">
        <h1 className="px-3 pt-2 pb-1 text-xl font-extrabold tracking-tight">
          On the water
        </h1>
        <ul>
          {crossings.map((crossing) => (
            <li key={crossing.id}>
              <button
                type="button"
                aria-pressed={crossing.id === picked}
                onClick={() =>
                  setPicked(crossing.id === picked ? undefined : crossing.id)
                }
                className={cn(
                  "hover:bg-accent focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left outline-none focus-visible:ring-2",
                  crossing.id === picked && "bg-secondary",
                )}
              >
                <i
                  className="size-3 shrink-0 rounded-full"
                  style={{ background: crossing.color }}
                />
                <span className="flex-1 leading-tight">
                  <span className="block font-semibold">
                    {crossing.from} to {crossing.to}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    {crossing.minutes} min crossing
                  </span>
                </span>
                <span className="text-right text-sm tabular-nums">
                  Next in
                  <b className="block">{untilNext(crossing, now)} min</b>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground px-3 pt-1 pb-2 text-xs">
          Real ferry lines, sample timetable.
        </p>
      </section>
    </main>
  );
}

function sailings({ first, every, minutes }: Crossing, now: number) {
  const latest = Math.floor((now - first) / every) * every + first;
  const found = [];
  for (let left = latest; now - left < minutes; left -= every) {
    found.push({
      departed: left,
      share: (now - left) / minutes,
      left: Math.ceil(minutes - (now - left)),
    });
  }
  return found;
}

function untilNext({ first, every }: Crossing, now: number) {
  return Math.ceil(every - ((((now - first) % every) + every) % every));
}

/** Minutes since midnight, moving every five seconds. */
function useMinutes() {
  return useSyncExternalStore(
    (tick) => {
      const timer = setInterval(tick, 5000);
      return () => clearInterval(timer);
    },
    () => {
      const now = new Date();
      const seconds = Math.floor(now.getSeconds() / 5) * 5;
      return now.getHours() * 60 + now.getMinutes() + seconds / 60;
    },
    () => 600,
  );
}
