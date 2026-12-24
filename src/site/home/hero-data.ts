// Real places. The route is from OSRM (OpenStreetMap data), simplified.
export const homeRoute: [number, number][] = [
  [-122.3045, 49.05041],
  [-122.31518, 49.05109],
  [-122.31547, 49.04608],
  [-122.31612, 49.04545],
  [-122.33695, 49.04576],
  [-122.33731, 49.03968],
  [-122.33935, 49.03945],
  [-122.3407, 49.03975],
  [-122.35274, 49.04578],
  [-122.38546, 49.05944],
  [-122.61472, 49.14964],
  [-122.6294, 49.15385],
  [-122.73884, 49.1828],
  [-122.76299, 49.18853],
  [-122.78956, 49.19555],
  [-122.79465, 49.1985],
  [-122.80329, 49.20695],
  [-122.80959, 49.21214],
  [-122.81479, 49.22351],
  [-122.81695, 49.22558],
  [-122.82098, 49.22735],
  [-122.83181, 49.22914],
  [-122.87799, 49.2345],
  [-122.88204, 49.23595],
  [-122.89597, 49.24427],
  [-122.89956, 49.24552],
  [-122.90334, 49.24621],
  [-122.90681, 49.24614],
  [-122.91008, 49.24535],
  [-122.92201, 49.23866],
  [-122.92738, 49.23685],
  [-122.93261, 49.23646],
  [-122.94609, 49.23754],
  [-122.9577, 49.2408],
  [-122.96388, 49.24211],
  [-122.96661, 49.24321],
  [-122.96886, 49.24495],
  [-122.97826, 49.25545],
  [-122.98205, 49.2574],
  [-122.98595, 49.25794],
  [-123.00492, 49.2579],
  [-123.00571, 49.25863],
  [-123.00391, 49.25907],
  [-123.00544, 49.25898],
  [-123.00771, 49.25808],
  [-123.01544, 49.25818],
  [-123.01986, 49.25881],
  [-123.02519, 49.26257],
  [-123.02708, 49.26953],
  [-123.08195, 49.26975],
  [-123.09996, 49.27287],
  [-123.09975, 49.27754],
  [-123.10477, 49.27748],
  [-123.10779, 49.27813],
  [-123.11743, 49.28426],
  [-123.12024, 49.2824],
];

type Point = [number, number];

export const towns: { name: string; note: string; at: Point }[] = [
  {
    name: "Vancouver",
    note: "End of the drive",
    at: homeRoute[homeRoute.length - 1],
  },
  { name: "Abbotsford", note: "Start of the drive", at: homeRoute[0] },
  {
    name: "Nanaimo",
    note: "Across the Strait of Georgia",
    at: [-123.94, 49.166],
  },
  {
    name: "Victoria",
    note: "Capital of British Columbia",
    at: [-123.365, 48.428],
  },
];

export const flights = ["Nanaimo", "Victoria"].map((name) => ({
  id: name,
  from: towns[0].at,
  to: towns.find((town) => town.name === name)!.at,
}));

/** A circle 25 km around Nanaimo. */
export const radius: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [
      Array.from({ length: 65 }, (_, i) => {
        const angle = ((i % 64) / 64) * 2 * Math.PI;
        const [lng, lat] = towns[2].at;
        const degrees = 25 / 111.2;
        return [
          lng + (degrees * Math.cos(angle)) / Math.cos((lat * Math.PI) / 180),
          lat + degrees * Math.sin(angle),
        ];
      }),
    ],
  },
};

/** Made-up points, scattered along the route, to show clustering. */
export const sample: GeoJSON.FeatureCollection<GeoJSON.Point> = {
  type: "FeatureCollection",
  features: Array.from({ length: 180 }, (_, i) => {
    const [lng, lat] = homeRoute[(i * 7) % homeRoute.length];
    const spread = 0.02 + (i % 9) * 0.014;
    return {
      type: "Feature",
      properties: {},
      geometry: {
        type: "Point",
        coordinates: [
          lng + spread * Math.cos(i * 2.4),
          lat - spread * 0.65 * Math.abs(Math.sin(i * 2.4)),
        ],
      },
    };
  }),
};
