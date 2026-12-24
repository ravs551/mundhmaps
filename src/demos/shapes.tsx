"use client";

import { useState } from "react";

import { MapView, Shapes } from "@/components/ui/map";

const countries =
  "https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson";

export default function ShapesDemo() {
  const [name, setName] = useState<string>();

  return (
    <MapView basemap="none" center={[10, 25]} zoom={0.9}>
      <Shapes<{ NAME: string }>
        data={countries}
        idKey="ADM0_A3"
        hoverFill={{ "fill-color": "#c2187f" }}
        onHover={(shape) => setName(shape?.properties.NAME)}
      />
      <p className="bg-background absolute top-3 left-3 rounded-lg border px-3 py-2 text-sm shadow-md">
        {name ?? "Point at a country"}
      </p>
    </MapView>
  );
}
