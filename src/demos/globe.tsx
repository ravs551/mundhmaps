import { MapView } from "@/components/ui/map";

export default function GlobeDemo() {
  return <MapView globe basemap="quiet" center={[-100, 35]} zoom={1.2} />;
}
