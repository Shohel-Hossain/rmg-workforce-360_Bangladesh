import type { DemoDataset } from "./demo-data";
import type { Actor } from "./access";
import { visibleIncidents } from "./access";
import { can } from "./rbac";
import { DISTRICT_COORDS } from "./geo";
import { MIN_CELL } from "./stats";
import type { Incident, IncidentKind, IncidentStatus, Severity } from "./types";

export interface MapIncident { id: string; kind: IncidentKind; severity: Severity; status: IncidentStatus; year: number; date: string }
export interface MapPoint {
  id: string; label: string; x: number; y: number; district: string; factories: number; workers: number;
  incidents: MapIncident[]; members: { id: string; name: string }[];
}
export type MapMode = "factories" | "aggregate";
const toMapInc = (i: Incident): MapIncident => ({ id: i.id, kind: i.kind, severity: i.severity, status: i.status, year: Number(i.date.slice(0, 4)), date: i.date });

type Project = (lng: number, lat: number) => [number, number];
/**
 * Factory mode: one point per factory (requires map:view). Aggregate mode: one point per district with
 * groups smaller than 5 suppressed and NO factory names, safe for researchers and for the public landing page.
 */
export function buildMapPoints(a: Actor | null, ds: DemoDataset, mode: MapMode, project: Project): MapPoint[] {
  if (mode === "factories") {
    if (!a || !can(a.role, "map:view")) return [];
    const inc = visibleIncidents(a, ds);
    return ds.factories.filter((f) => f.active || true).map((f) => {
      const [x, y] = project(f.lng, f.lat);
      return { id: f.id, label: f.name, x, y, district: f.district, factories: 1, workers: f.declaredWorkers, incidents: inc.filter((i) => i.factoryId === f.id).map(toMapInc), members: [{ id: f.id, name: f.name }] };
    });
  }
  const byD = new Map<string, MapPoint>();
  for (const f of ds.factories) {
    const c = DISTRICT_COORDS[f.district]; if (!c) continue;
    const cur = byD.get(f.district) ?? { id: `D-${f.district}`, label: f.district, x: project(c[1], c[0])[0], y: project(c[1], c[0])[1], district: f.district, factories: 0, workers: 0, incidents: [], members: [] };
    cur.factories++; cur.workers += f.declaredWorkers; byD.set(f.district, cur);
  }
  const fd = new Map(ds.factories.map((f) => [f.id, f.district]));
  for (const i of ds.incidents) { const p = byD.get(fd.get(i.factoryId) ?? ""); if (p) p.incidents.push(toMapInc(i)); }
  return [...byD.values()].filter((p) => p.factories >= MIN_CELL).map((p) => (p.incidents.length >= MIN_CELL ? p : { ...p, incidents: [] }));
}
export function mapModeFor(a: Actor | null): MapMode | null {
  if (!a) return null;
  if (can(a.role, "map:view")) return "factories";
  if (can(a.role, "map:aggregate")) return "aggregate";
  return null;
}
