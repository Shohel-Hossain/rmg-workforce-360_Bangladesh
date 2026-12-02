import "server-only";
import { geoMercator, geoPath, type GeoPermissibleObjects } from "d3-geo";
import bd from "@/data/bangladesh.geo.json";
import { DISTRICT_COORDS } from "./geo";

export const MAP_W = 640, MAP_H = 780;
const shape = bd as unknown as GeoPermissibleObjects;
const projection = geoMercator().fitExtent([[24, 24], [MAP_W - 24, MAP_H - 24]], shape);
export const OUTLINE: string = geoPath(projection)(shape) ?? "";
export function project(lng: number, lat: number): [number, number] { const p = projection([lng, lat]); return p ? [Number(p[0].toFixed(1)), Number(p[1].toFixed(1))] : [0, 0]; }
export const DISTRICT_LABELS = Object.entries(DISTRICT_COORDS).map(([name, [lat, lng]]) => { const [x, y] = project(lng, lat); return { name, x, y }; });

/** Outer rings of the outline in projected map coordinates, thinned for WebGL (about 1.6 px between points, tiny islets dropped). */
type Poly = { type: "Polygon"; coordinates: number[][][] } | { type: "MultiPolygon"; coordinates: number[][][][] };
const geom = ((bd as unknown as { geometry?: Poly }).geometry ?? (bd as unknown as Poly));
const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
const area = (r: [number, number][]) => Math.abs(r.reduce((a, [x, y], i) => { const [x2, y2] = r[(i + 1) % r.length]; return a + (x * y2 - x2 * y); }, 0) / 2);
export const RINGS: [number, number][][] = polys.map((pg) => {
  const out: [number, number][] = [];
  for (const [lng, lat] of pg[0]) { const q = projection([lng, lat]); if (!q) continue; const last = out[out.length - 1]; if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) >= 1.6) out.push([Number(q[0].toFixed(1)), Number(q[1].toFixed(1))]); }
  return out;
}).filter((r) => r.length >= 4 && area(r) > 40);
