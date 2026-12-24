import { highlight } from "@/site/code/highlight";

// In drawing order. `always` parts show whatever is switched on.
const parts = {
  open: `<MapView bounds={salishSea}>`,
  area: `  <Shapes data={ferryZone} />`,
  route: `  <Path points={drive} />`,
  arcs: `  <Arcs arcs={flights} />`,
  clusters: `  <Clusters data={sightings} />`,
  pins: `  {towns.map((town) => (
    <Pin
      key={town.name}
      at={town.at}
      label={town.name}
      card={town.note}
    />
  ))}`,
  close: `  <MapTools corner="bottom-left" />
</MapView>`,
};

export interface HeroPart {
  id: string;
  code: string;
  html: string;
}

export const heroCode = (): Promise<HeroPart[]> =>
  Promise.all(
    Object.entries(parts).map(async ([id, code]) => ({
      id,
      code,
      html: await highlight(code),
    })),
  );
