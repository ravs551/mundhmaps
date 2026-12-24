/** The map pages, in the order the site lists them. */
export const showcase = [
  {
    slug: "service-area",
    title: "Service area",
    summary: "Drop a pin on an address and see the travel fee.",
  },
  {
    slug: "crew-day",
    title: "Crew day",
    summary: "One crew's jobs in driving order, ticked off as they go.",
  },
  {
    slug: "shop-finder",
    title: "Shop finder",
    summary: "Search shops, sorted by distance as the map moves.",
  },
  {
    slug: "ferry-crossings",
    title: "Ferry crossings",
    summary: "Boats moving along their routes, on a timetable.",
  },
  {
    slug: "trail-guide",
    title: "Trail guide",
    summary: "A hike with an elevation profile that moves you along it.",
  },
  {
    slug: "whale-sightings",
    title: "Whale sightings",
    summary: "Hundreds of reports in clusters, by species and month.",
  },
  {
    slug: "quake-watch",
    title: "Quake watch",
    summary: "This week's earthquakes on a dotted globe, live.",
  },
  {
    slug: "flight-desk",
    title: "Flight desk",
    summary: "An airline's routes, drawn thicker where it flies more.",
  },
  {
    slug: "team-clock",
    title: "Team clock",
    summary: "Who is at work around the world, now and in a few hours.",
  },
  {
    slug: "world-income",
    title: "World income",
    summary: "Countries shaded by income per person.",
  },
] as const;

export type ShowcasePage = (typeof showcase)[number];
