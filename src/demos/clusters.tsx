import { Clusters, MapView } from "@/components/ui/map";

// 5,900 earthquakes, from MapLibre's own examples.
const quakes =
  "https://maplibre.org/maplibre-gl-js/docs/assets/earthquakes.geojson";

export default function ClustersDemo() {
  return (
    <MapView basemap="quiet" center={[-120, 45]} zoom={1.8}>
      <Clusters data={quakes} />
    </MapView>
  );
}
