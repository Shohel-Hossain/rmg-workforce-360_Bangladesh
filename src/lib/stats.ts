import { completeness } from "./completeness";
import type { Worker } from "./types";
import type { DemoDataset } from "./demo-data";
import type { EventType } from "./types";

const SEP: EventType[] = ["resignation", "termination", "retrenchment", "factory_closure", "contract_expiration"];
export const MIN_CELL = 5; // k-anonymity threshold for aggregates shown to non-privileged roles

export function countBy<T>(items: T[], key: (t: T) => string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const i of items) { const k = key(i); out[k] = (out[k] ?? 0) + 1; }
  return out;
}
export function suppress(map: Record<string, number>, k = MIN_CELL) {
  return Object.entries(map).filter(([, v]) => v >= k).map(([name, value]) => ({ name, value }));
}
const monthOf = (d: string) => d.slice(0, 7);

/** Every figure is computed from the records passed in; nothing is hard-coded. */
export function computeNational(ds: Pick<DemoDataset, "workers" | "factories" | "events" | "grievances">) {
  const { workers, factories, events, grievances } = ds;
  const separations = events.filter((e) => SEP.includes(e.type));
  const byType = (t: EventType) => events.filter((e) => e.type === t).length;
  const registrationsByMonth = countBy(workers, (w) => monthOf(w.registeredAt));
  const joinByMonth = countBy(events.filter((e) => e.type === "new_joining"), (e) => monthOf(e.date));
  const sepByMonth = countBy(separations, (e) => monthOf(e.date));
  const reByMonth = countBy(events.filter((e) => e.type === "re_employment"), (e) => monthOf(e.date));
  const months = Array.from(new Set([...Object.keys(joinByMonth), ...Object.keys(sepByMonth), ...Object.keys(registrationsByMonth), ...Object.keys(reByMonth)])).sort().slice(-24);
  const factoryName = (id: string) => factories.find((f) => f.id === id)?.name ?? id;
  return {
    totals: {
      registered: workers.length,
      employed: workers.filter((w) => w.status === "employed").length,
      available: workers.filter((w) => w.status === "available").length,
      factories: factories.length,
      newJoinings: byType("new_joining"),
      separations: separations.length,
      retrenchments: byType("retrenchment"),
      resignations: byType("resignation"),
      closures: byType("factory_closure"),
      pendingVerification: workers.filter((w) => w.verification === "pending").length + events.filter((e) => e.verification === "pending").length,
      activeDisputes: events.filter((e) => e.verification === "disputed").length + grievances.filter((g) => !["resolved", "rejected"].includes(g.status)).length,
    },
    monthly: months.map((m) => ({ month: m, registrations: registrationsByMonth[m] ?? 0, joinings: joinByMonth[m] ?? 0, separations: sepByMonth[m] ?? 0, reemployment: reByMonth[m] ?? 0 })),
    byDistrict: countBy(workers, (w) => w.district),
    byDivision: countBy(workers, (w) => w.division),
    byDepartment: countBy(workers, (w) => w.department),
    bySkill: countBy(workers.flatMap((w) => w.skills.map((s) => ({ s }))), (x) => x.s),
    byFactory: countBy(workers.filter((w) => w.currentFactoryId), (w) => factoryName(w.currentFactoryId!)),
    separationsByCategory: countBy(separations, (e) => e.type),
    reemploymentRate: (() => {
      const sep = new Set(separations.map((e) => e.workerId));
      const re = new Set(events.filter((e) => e.type === "re_employment").map((e) => e.workerId));
      return sep.size ? [...re].filter((w) => sep.has(w)).length / sep.size : 0;
    })(),
    mobility: (() => { // workers who joined 2+ distinct factories
      const m = new Map<string, Set<string>>();
      for (const e of events.filter((e) => e.type === "new_joining")) { if (!m.has(e.workerId)) m.set(e.workerId, new Set()); m.get(e.workerId)!.add(e.factoryId); }
      return { multiFactoryWorkers: [...m.values()].filter((s) => s.size >= 2).length, totalWithHistory: m.size };
    })(),
    trainingNeeds: countBy(workers.filter((w) => !w.skills.includes("Basic Safety")), () => "No recorded Basic Safety training"),
  };
}
export type NationalStats = ReturnType<typeof computeNational>;

export function computeFactory(factoryId: string, ds: Pick<DemoDataset, "workers" | "factories" | "events" | "verifications">) {
  const f = ds.factories.find((x) => x.id === factoryId);
  const ev = ds.events.filter((e) => e.factoryId === factoryId);
  const ids = new Set(ev.map((e) => e.workerId));
  return {
    factory: f,
    totalRegistered: ids.size,
    currentlyEmployed: ds.workers.filter((w) => w.currentFactoryId === factoryId).length,
    newJoinings: ev.filter((e) => e.type === "new_joining").length,
    resignations: ev.filter((e) => e.type === "resignation").length,
    retrenchments: ev.filter((e) => e.type === "retrenchment").length,
    terminations: ev.filter((e) => e.type === "termination").length,
    vacancies: f?.vacancies ?? 0,
    pendingVerification: ds.verifications.filter((v) => v.factoryId === factoryId && v.status === "pending").length,
  };
}

/** Data-quality view for one factory's own workers. Not a score about people. */
export function profileQuality(factoryId: string, workers: Worker[]) {
  const mine = workers.filter((w) => w.currentFactoryId === factoryId || w.registeredByFactoryId === factoryId);
  const rows = mine.map((w) => ({ w, ...completeness(w) }));
  const missing = (label: string) => rows.filter((r) => r.missing.includes(label)).length;
  return {
    total: rows.length,
    avgPct: rows.length ? Math.round(rows.reduce((t, r) => t + r.pct, 0) / rows.length) : 0,
    complete: rows.filter((r) => r.pct === 100).length,
    noPhoto: missing("Photo"), noNidImage: rows.filter((r) => r.missing.includes("NID image (front)") || r.missing.includes("NID image (back)")).length,
    noNidNumber: missing("NID / birth reg. number"), noEmergency: missing("Emergency contact"),
    attention: rows.filter((r) => r.pct < 100).sort((a, b) => a.pct - b.pct).slice(0, 12),
  };
}
