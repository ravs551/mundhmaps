import { Coffee } from "lucide-react";

import { MapView, Pin } from "@/components/ui/map";

export default function PinsDemo() {
  return (
    <MapView center={[-123.104, 49.279]} zoom={11.2}>
      <Pin at={[-123.139, 49.288]} label="Seawall" hint="Good for a run" />
      <Pin at={[-123.07, 49.27]} caption="Roastery" captionSide="below">
        <span className="bg-primary text-primary-foreground grid size-9 place-items-center rounded-full border-2 border-white shadow-md">
          <Coffee className="size-4" />
        </span>
      </Pin>
    </MapView>
  );
}
