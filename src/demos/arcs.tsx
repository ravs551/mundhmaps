"use client";

import { useState } from "react";

import { Arcs, MapView, type Arc } from "@/components/ui/map";

const shipments: (Arc & { cargo: string })[] = [
  { id: 1, from: [-123.1, 49.3], to: [139.7, 35.6], cargo: "Lumber" },
  { id: 2, from: [-123.1, 49.3], to: [174.8, -36.8], cargo: "Paper" },
  { id: 3, from: [-123.1, 49.3], to: [-70.6, -33.4], cargo: "Potash" },
];

export default function ArcsDemo() {
  const [over, setOver] = useState<(typeof shipments)[number] | null>(null);

  return (
    <MapView basemap="quiet" center={[-150, 10]} zoom={0.9} renderWorldCopies>
      <Arcs
        arcs={shipments}
        hoverLine={{ "line-color": "#c2187f", "line-width": 4 }}
        onHover={setOver}
      />
      <p className="bg-background absolute top-3 left-3 rounded-lg border px-3 py-2 text-sm shadow-md">
        {over ? over.cargo : "Point at a line"}
      </p>
    </MapView>
  );
}
