import { z } from "zod";
import { ds, logAudit, registerWorker } from "./store";
import type { Actor } from "./access";
import { assertCan } from "./rbac";
import { DISTRICTS, DISTRICT_COORDS, DISTRICT_DIVISION } from "./geo";
import { parseCsv } from "./csv-parse";
import type { Factory } from "./types";

export const factorySchema = z.object({
  name: z.string().trim().min(3, "Enter the factory name").max(120),
  district: z.enum(DISTRICTS as [string, ...string[]]),
  type: z.enum(["Woven", "Knit", "Sweater", "Denim", "Mixed"]),
  membership: z.enum(["BGMEA", "BKMEA", "None"]).default("None"),
  declaredWorkers: z.coerce.number().int().min(1).max(50000),
});
export type ImportReport = { ok: boolean; added: number; skipped: { row: number; reason: string }[]; message?: string };

function h(s: string) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; }

function make(raw: unknown): { ok: true; f: Factory } | { ok: false; errors: Record<string, string[] | undefined> } {
  const p = factorySchema.safeParse(raw);
  if (!p.success) return { ok: false, errors: p.error.flatten().fieldErrors };
  const d = ds();
  const n = d.factories.reduce((m, f) => Math.max(m, Number(f.id.slice(2))), 199) + 1;
  const [la, lo] = DISTRICT_COORDS[p.data.district];
  const f: Factory = {
    id: `F-${n}`, code: `FC-${1001 + (n - 200)}`, name: p.data.name, nameBn: "", membership: p.data.membership,
    membershipVerified: false, address: `${p.data.district} (address not recorded)`, district: p.data.district, division: DISTRICT_DIVISION[p.data.district],
    type: p.data.type, products: [], declaredWorkers: p.data.declaredWorkers, hrContact: "", active: true, verification: "pending", vacancies: 0,
    lat: la + (h(`${n}a`) - 0.5) * 0.14, lng: lo + (h(`${n}b`) - 0.5) * 0.14,
    safety: { floors: 1, exits: 0, fireAlarm: false, sprinklers: false, lastFireDrill: null, lastInspection: null, structuralCertificate: "unknown", verified: false },
  };
  return { ok: true, f };
}
export function addFactory(a: Actor, raw: unknown) {
  assertCan(a.role, "factories:manage");
  const r = make(raw); if (!r.ok) return r;
  ds().factories.push(r.f); logAudit(a, "factory.create", r.f.id);
  return { ok: true as const, factory: r.f };
}
export function setFactoryActive(a: Actor, id: string, active: boolean) {
  assertCan(a.role, "factories:manage");
  const f = ds().factories.find((x) => x.id === id); if (!f) return null;
  f.active = active; logAudit(a, active ? "factory.activate" : "factory.deactivate", id); return f;
}
export function approveFactory(a: Actor, id: string) {
  assertCan(a.role, "factories:approve");
  const f = ds().factories.find((x) => x.id === id); if (!f) return null;
  f.verification = "verified"; logAudit(a, "factory.approve", id); return f;
}
export function importFactories(a: Actor, csv: string): ImportReport {
  assertCan(a.role, "factories:manage");
  const p = parseCsv(csv); if (p.error) return { ok: false, added: 0, skipped: [], message: p.error };
  let added = 0; const skipped: ImportReport["skipped"] = [];
  p.rows.forEach((r, i) => {
    const dup = ds().factories.some((f) => f.name.toLowerCase() === (r.name ?? "").toLowerCase() && f.district === r.district);
    if (dup) { skipped.push({ row: i + 2, reason: "A factory with this name already exists in that district" }); return; }
    const m = make({ name: r.name, district: r.district, type: r.type || "Mixed", membership: r.membership || "None", declaredWorkers: r.declaredworkers || r.workers || 1 });
    if (!m.ok) { skipped.push({ row: i + 2, reason: Object.entries(m.errors).map(([k, v]) => `${k}: ${v?.[0]}`).join("; ") }); return; }
    ds().factories.push(m.f); added++;
  });
  logAudit(a, "factory.import", `${added} rows`);
  return { ok: true, added, skipped };
}
/** Bulk worker import. The importing admin attests that each worker was informed and consented. Possible duplicates are skipped, never merged. */
export function importWorkers(a: Actor, csv: string, consentAttested: boolean): ImportReport {
  assertCan(a.role, "workers:create");
  if (!consentAttested) return { ok: false, added: 0, skipped: [], message: "Confirm that the workers consented before importing." };
  const p = parseCsv(csv); if (p.error) return { ok: false, added: 0, skipped: [], message: p.error };
  let added = 0; const skipped: ImportReport["skipped"] = [];
  p.rows.forEach((r, i) => {
    const res = registerWorker(a, { name: r.name, nameBn: r.namebn, dob: r.dob, gender: r.gender, phone: r.phone, district: r.district, department: r.department || "Sewing", designation: r.designation || "Operator", experienceYears: r.experienceyears || 0, consent: true });
    if (res.ok) added++;
    else if ("duplicates" in res && res.duplicates) skipped.push({ row: i + 2, reason: `Possible duplicate of ${res.duplicates[0].worker.id}` });
    else skipped.push({ row: i + 2, reason: Object.entries(res.errors ?? {}).map(([k, v]) => `${k}: ${v?.[0]}`).join("; ") || "Invalid row" });
  });
  logAudit(a, "worker.import", `${added} rows`);
  return { ok: true, added, skipped };
}
