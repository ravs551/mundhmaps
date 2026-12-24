import type { LngLat } from "./engine";

/** A line you can ask for the point, or the part, at a share of its length. */
export function measurePath(points: LngLat[]) {
  // Good enough at city or country scale: a degree of longitude shrinks with
  // the cosine of the latitude.
  const reached = [0];
  points.slice(1).forEach(([lng, lat], i) => {
    const [fromLng, fromLat] = points[i];
    const shrink = Math.cos((((lat + fromLat) / 2) * Math.PI) / 180);
    reached.push(
      reached[i] + Math.hypot((lng - fromLng) * shrink, lat - fromLat),
    );
  });
  const length = reached[reached.length - 1];

  function locate(share: number) {
    const target = length * Math.min(1, Math.max(0, share || 0));
    const next = Math.max(
      1,
      reached.findIndex((distance) => distance >= target),
    );
    const span = reached[next] - reached[next - 1];
    const t = span ? (target - reached[next - 1]) / span : 0;
    const [a, b] = [points[next - 1], points[next]];
    const point: LngLat = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    return { next, point };
  }

  return {
    pointAt(share: number): LngLat | undefined {
      return points.length < 2 ? points[0] : locate(share).point;
    },
    upTo(share: number): LngLat[] {
      if (points.length < 2 || !(share > 0)) return [];
      const { next, point } = locate(share);
      return [...points.slice(0, next), point];
    },
  };
}
