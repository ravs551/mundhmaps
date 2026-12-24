"use client";

import { Truck } from "lucide-react";
import { useState } from "react";

import { MapView, Path, PathPin, type LngLat } from "@/components/ui/map";

const drive: LngLat[] = [
  [-122.3045, 49.0504],
  [-122.3855, 49.0594],
  [-122.6147, 49.1496],
  [-122.7629, 49.1885],
  [-122.817, 49.2256],
  [-122.904, 49.2462],
  [-123.004, 49.259],
  [-123.1202, 49.2824],
];

export default function PathProgressDemo() {
  const [share, setShare] = useState(0.6);

  return (
    <MapView center={[-122.71, 49.15]} zoom={8.1}>
      <Path
        points={drive}
        color="#8fb4c6"
        progress={share}
        done={{ color: "#c2187f" }}
      >
        <PathPin stop="progress" label="Van">
          <span className="grid size-8 place-items-center rounded-full border-2 border-white bg-[#c2187f] text-white shadow-md">
            <Truck className="size-4" />
          </span>
        </PathPin>
      </Path>
      <input
        type="range"
        aria-label="Progress"
        min={0}
        max={1}
        step={0.01}
        value={share}
        onChange={(event) => setShare(Number(event.target.value))}
        className="accent-primary absolute top-4 left-4 w-48"
      />
    </MapView>
  );
}
