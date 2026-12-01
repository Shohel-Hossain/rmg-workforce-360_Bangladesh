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
