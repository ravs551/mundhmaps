import { MapTools, MapView } from "@/components/ui/map";

export default function MapDemo() {
  return (
    <MapView center={[-123.12, 49.28]} zoom={11}>
      <MapTools />
    </MapView>
  );
}
