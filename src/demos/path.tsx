import { MapView, Path, PathPin, type LngLat } from "@/components/ui/map";

const seawall: LngLat[] = [
  [-123.1339, 49.2934],
  [-123.1273, 49.2972],
  [-123.1177, 49.3012],
  [-123.1243, 49.3047],
  [-123.1365, 49.3108],
  [-123.1415, 49.3137],
  [-123.1524, 49.3103],
  [-123.1566, 49.3034],
  [-123.1521, 49.2959],
  [-123.1436, 49.2894],
];

export default function PathDemo() {
  return (
    <MapView center={[-123.137, 49.3015]} zoom={12.1}>
      <Path points={seawall}>
        <PathPin stop="start" label="Start" hint="Start here" />
        <PathPin stop="end" label="End" hint="Swim at the end" />
      </Path>
    </MapView>
  );
}
