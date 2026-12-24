"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { MapCard, MapView, Pin } from "@/components/ui/map";

export default function CardsDemo() {
  const [open, setOpen] = useState(true);

  return (
    <MapView center={[-123.122, 49.287]} zoom={11.2}>
      <Pin
        at={[-123.1, 49.265]}
        label="Science centre"
        card={
          <>
            <b>Science centre</b>
            <p className="text-muted-foreground">Open 10 to 5</p>
          </>
        }
      />
      {open ? (
        <MapCard
          at={[-123.145, 49.3]}
          closable
          onClose={() => setOpen(false)}
          options={{ closeOnClick: false }}
        >
          <b className="pr-6">Stanley Park</b>
          <p className="text-muted-foreground">400 hectares of forest</p>
        </MapCard>
      ) : (
        <Button className="absolute top-3 left-3" onClick={() => setOpen(true)}>
          Show the park
        </Button>
      )}
    </MapView>
  );
}
