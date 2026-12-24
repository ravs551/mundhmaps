"use client";

import { Dots, MapView, useGeoJSON } from "@/components/ui/map";

const countries =
  "https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson";

export default function DotsDemo() {
  const { data } = useGeoJSON(countries);

  return (
    <MapView basemap="none" globe center={[-95, 35]} zoom={1.3} busy={!data}>
      {data && (
        <Dots
          data={data}
          gap={2}
          fill={{
            "fill-color": [
              "match",
              ["get", "ADM0_A3"],
              "CAN",
              "#c2187f",
              "#94b7c9",
            ],
          }}
        />
      )}
    </MapView>
  );
}
