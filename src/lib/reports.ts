import type { DemoDataset } from "./demo-data";
import type { RoleCode } from "./types";
import { visibleWorkers, visibleEvents, visibleGrievances, redactWorker, type Actor } from "./access";
import { computeNational, suppress } from "./stats";


export type ReportId = "national_summary" | "factory_workforce" | "worker_history" | "separation" | "district" | "monthly_flow" | "reemployment" | "skills" | "pending_verification" | "grievance";
export interface ReportDef { id: ReportId; title: string; desc: string; allowed: RoleCode[] }

const ADMINS: RoleCode[] = ["super_admin", "government_admin"];
const AGG: RoleCode[] = [...ADMINS, "bgmea_admin", "bkmea_admin", "dife_officer", "researcher", "auditor"];
const FACTORY: RoleCode[] = ["factory_owner", "factory_hr_manager", "factory_hr_executive"];
export const REPORTS: ReportDef[] = [
  { id: "national_summary", title: "National workforce summary", desc: "Aggregated national totals", allowed: [...ADMINS, "bgmea_admin", "bkmea_admin", "dife_officer", "auditor"] },
  { id: "factory_workforce", title: "Factory workforce report", desc: "Workers linked to your factory", allowed: [...ADMINS, "factory_owner", "factory_hr_manager"] },
  { id: "worker_history", title: "Worker employment history", desc: "Employment events for one worker (own history for workers)", allowed: [...ADMINS, "worker"] },
  { id: "separation", title: "Separation report", desc: "Separations by category (aggregated)", allowed: [...ADMINS, "bgmea_admin", "bkmea_admin", "dife_officer", ...FACTORY.slice(0, 2)] },
  { id: "district", title: "District-wise report", desc: "Workers by district (small cells suppressed)", allowed: AGG },
  { id: "monthly_flow", title: "Monthly joining & separation", desc: "Monthly flow", allowed: AGG },
  { id: "reemployment", title: "Re-employment report", desc: "Re-employment events by month", allowed: AGG },
  { id: "skills", title: "Skills report", desc: "Skill distribution (small cells suppressed)", allowed: AGG },
  { id: "pending_verification", title: "Pending verification report", desc: "Records waiting for review", allowed: [...ADMINS, "factory_hr_manager"] },
  { id: "grievance", title: "Grievance report", desc: "Grievance counts by status", allowed: [...ADMINS, "dife_officer"] },
];
export function reportAllowed(role: RoleCode, id: ReportId) { return !!REPORTS.find((r) => r.id === id)?.allowed.includes(role); }

export interface ReportFilters { from?: string; to?: string; factoryId?: string; district?: string; designation?: string; status?: string; workerId?: string }

/** Generates report rows. Permission is enforced HERE (server side) and data is scoped to the actor. */
export function generateReport(a: Actor, id: ReportId, ds: DemoDataset, f: ReportFilters = {}): { rows: Record<string, unknown>[]; error?: string } {
  if (!reportAllowed(a.role, id)) return { rows: [], error: "forbidden" };
  const inRange = (d: string) => (!f.from || d >= f.from) && (!f.to || d <= f.to);
  const scope = a.role === "worker" || FACTORY.includes(a.role);
  const workers = visibleWorkers(a, ds).filter((w) => (!f.district || w.district === f.district) && (!f.designation || w.designation === f.designation) && (!f.status || w.status === f.status) && (!f.factoryId || w.currentFactoryId === f.factoryId));
  switch (id) {
    case "national_summary": { const t = computeNational(ds).totals; return { rows: Object.entries(t).map(([metric, value]) => ({ metric, value })) }; }
    case "factory_workforce":
      return { rows: workers.map((w) => { const r = redactWorker(a, w); return { worker_id: r.id, name: r.name, designation: r.designation, department: r.department, status: r.status, verification: r.verification, district: r.district }; }) };
    case "worker_history": {
      const wid = a.role === "worker" ? a.workerId : f.workerId;
      if (!wid) return { rows: [], error: "workerId required" };
      return { rows: visibleEvents(a, ds, wid).filter((e) => inRange(e.date)).sort((x, y) => x.date.localeCompare(y.date)).map((e) => ({ event_id: e.id, worker_id: e.workerId, factory: ds.factories.find((x) => x.id === e.factoryId)?.name, type: e.type, date: e.date, verification: e.verification })) };
    }
    case "separation": {
      const evs = (scope ? visibleEvents(a, ds) : ds.events).filter((e) => e.separationCategory && inRange(e.date) && (!f.factoryId || e.factoryId === f.factoryId));
      const by: Record<string, number> = {}; evs.forEach((e) => (by[e.separationCategory!] = (by[e.separationCategory!] ?? 0) + 1));
      return { rows: Object.entries(by).map(([category, count]) => ({ category, count })) };
    }
    case "district": { const n = computeNational({ ...ds, workers }); return { rows: suppress(n.byDistrict).map((x) => ({ district: x.name, workers: x.value })) }; }
    case "monthly_flow": return { rows: computeNational({ ...ds, events: ds.events.filter((e) => inRange(e.date)) }).monthly.map((m) => ({ month: m.month, joinings: m.joinings, separations: m.separations })) };
    case "reemployment": return { rows: computeNational({ ...ds, events: ds.events.filter((e) => inRange(e.date)) }).monthly.map((m) => ({ month: m.month, reemployment: m.reemployment })) };
    case "skills": return { rows: suppress(computeNational({ ...ds, workers }).bySkill).map((x) => ({ skill: x.name, workers: x.value })) };
    case "pending_verification": {
      const ws = workers.filter((w) => w.verification === "pending").map((w) => ({ kind: "worker", id: w.id, detail: w.name }));
      const evs = visibleEvents(a, ds).filter((e) => e.verification === "pending").map((e) => ({ kind: "event", id: e.id, detail: `${e.type} ${e.date}` }));
      return { rows: [...ws, ...evs] };
    }
    case "grievance": { const by: Record<string, number> = {}; visibleGrievances(a, ds).forEach((g) => (by[g.status] = (by[g.status] ?? 0) + 1)); return { rows: Object.entries(by).map(([status, count]) => ({ status, count })) }; }
  }
}
